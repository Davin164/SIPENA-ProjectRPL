import { metric } from '@vercel/functions';
import { NextResponse } from 'next/server';
import { getClientIp, requireApiAuth } from '@/lib/auth';
import { computeSha256Hex } from '@/lib/formatters';
import { prisma } from '@/lib/prisma';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { serializeSubmission, SUBMISSION_FULL_INCLUDE } from '@/lib/submission-serializer';
import { reviewDecisionSchema } from '@/lib/validators';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const startedAt = performance.now();
  const auth = await requireApiAuth(['PEMBINA', 'BEM', 'DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = reviewDecisionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? SYSTEM_MESSAGES.REQUIRED_FIELD },
        { status: 400 },
      );
    }

    const sub = await prisma.eventSubmission.findUnique({
      where: { id },
      include: {
        organization: { select: { id: true, shortName: true, pembinaId: true } },
        slot: true,
        documents: { where: { type: 'PROPOSAL' }, orderBy: { version: 'desc' }, take: 1 },
      },
    });

    if (!sub) {
      return NextResponse.json({ error: 'Pengajuan tidak ditemukan' }, { status: 404 });
    }

    // Optimistic concurrency guard
    if (
      parsed.data.expectedUpdatedAt &&
      sub.updatedAt.toISOString() !== parsed.data.expectedUpdatedAt
    ) {
      metric('sipena.reviews.processed', 1, { outcome: 'concurrency_conflict' });
      return NextResponse.json({ error: SYSTEM_MESSAGES.CONCURRENT_MODIFICATION }, { status: 409 });
    }

    // Enforce stage ownership
    if (auth.user.role === 'PEMBINA') {
      if (sub.organization.pembinaId !== auth.user.id || sub.status !== 'REVIEW_PEMBINA') {
        return NextResponse.json(
          { error: 'Berkas ini tidak berada pada antrean telaah Dosen Pembina Anda' },
          { status: 403 },
        );
      }
    } else if (auth.user.role === 'BEM' && sub.status !== 'REVIEW_BEM') {
      return NextResponse.json(
        { error: 'Berkas ini tidak berada pada antrean telaah BEM' },
        { status: 403 },
      );
    } else if (auth.user.role === 'DEKANAT' && sub.status !== 'REVIEW_DEKANAT') {
      return NextResponse.json(
        { error: 'Berkas ini tidak berada pada antrean pengesahan Dekanat' },
        { status: 403 },
      );
    }

    const ip = getClientIp(request);
    const stage = auth.user.role as 'PEMBINA' | 'BEM' | 'DEKANAT';
    const latestDoc = sub.documents[0];
    const docSha256 =
      latestDoc?.sha256 ?? computeSha256Hex(`${sub.code}:v${sub.versionCount}:${sub.title}`);

    const result = await prisma.$transaction(async (tx) => {
      if (parsed.data.decision === 'APPROVE') {
        const sigStage = stage === 'DEKANAT' ? 'DEKANAT_PROPOSAL' : stage;

        const signature = await tx.digitalSignature.create({
          data: {
            submissionId: sub.id,
            signerId: auth.user.id,
            stage: sigStage,
            signerName: auth.user.name,
            signerTitle: auth.user.positionTitle,
            signerCode: auth.user.signerCode,
            documentVersion: sub.versionCount,
            sha256: docSha256,
            qrColor: auth.user.qrColor || '#1E3A8A',
            showEmblem: auth.user.showEmblem,
          },
        });

        await tx.review.create({
          data: {
            submissionId: sub.id,
            reviewerId: auth.user.id,
            stage,
            decision: 'APPROVE',
            notes: parsed.data.notes || null,
            approvalCycle: sub.approvalCycle,
          },
        });

        if (latestDoc) {
          await tx.documentVersion.update({
            where: { id: latestDoc.id },
            data: {
              isSigned: true,
              signedStage:
                stage === 'DEKANAT'
                  ? 'Dekanat Final (3 TTD QR)'
                  : stage === 'BEM'
                    ? 'BEM Fasilkom (2 TTD QR)'
                    : 'Dosen Pembina (1 TTD QR)',
            },
          });
        }

        const nextStatus =
          stage === 'PEMBINA'
            ? 'REVIEW_BEM'
            : stage === 'BEM'
              ? 'REVIEW_DEKANAT'
              : 'DISETUJUI';

        const lpjDeadlineAt =
          stage === 'DEKANAT'
            ? new Date(sub.endAt.getTime() + 14 * 24 * 60 * 60 * 1000)
            : sub.lpjDeadlineAt;

        if (stage === 'DEKANAT' && sub.slot) {
          await tx.venueSlot.update({
            where: { id: sub.slot.id },
            data: { slotType: 'CONFIRMED', isActive: true },
          });
        }

        const nextSub = await tx.eventSubmission.update({
          where: { id: sub.id },
          data: {
            status: nextStatus,
            publishStatus: stage === 'DEKANAT' ? 'PUBLISHED' : sub.publishStatus,
            publishedAt: stage === 'DEKANAT' ? new Date() : sub.publishedAt,
            lpjDeadlineAt,
          },
          include: SUBMISSION_FULL_INCLUDE,
        });

        await tx.activityLog.create({
          data: {
            actorId: auth.user.id,
            actorName: auth.user.name,
            actorRole: auth.user.role,
            action: stage === 'DEKANAT' ? 'SIGNED_FINAL_APPROVED' : `SIGNED_APPROVED_${stage}`,
            entity: 'digital_signatures',
            entityCode: sub.code,
            description:
              stage === 'DEKANAT'
                ? `Mengesahkan final ${sub.title} dengan Stempel TTD QR, mengonfirmasi slot, dan mempublikasikan event.`
                : `Menyematkan Stempel TTD QR tahap ${stage} dan meneruskan ${sub.code} ke tahap berikutnya.`,
            ipAddress: ip,
            sha256: docSha256,
          },
        });

        await tx.notification.create({
          data: {
            userId: sub.submittedById,
            title:
              stage === 'DEKANAT'
                ? `Proposal Disetujui & Publish (${sub.code})`
                : `Disetujui ${stage} (${sub.code})`,
            message:
              stage === 'DEKANAT'
                ? `${sub.title} resmi disahkan Dekanat, slot ruangan CONFIRMED, dan tayang di Agenda Publik.`
                : `${sub.title} telah ditandatangani QR oleh ${stage} dan diteruskan ke tahap berikutnya.`,
            href: `/pengajuan/${sub.id}`,
            kind: 'SUCCESS',
          },
        });

        // Notify next-stage reviewers automatically
        if (stage === 'PEMBINA' || stage === 'BEM') {
          const nextReviewerRole = stage === 'PEMBINA' ? 'BEM' : 'DEKANAT';
          const nextReviewers = await tx.user.findMany({
            where: { role: nextReviewerRole, isActive: true },
            select: { id: true },
          });
          if (nextReviewers.length > 0) {
            await tx.notification.createMany({
              data: nextReviewers.map((rev) => ({
                userId: rev.id,
                title:
                  nextReviewerRole === 'DEKANAT'
                    ? `Siap Pengesahan Dekanat (${sub.code})`
                    : `Antrean Telaah BEM (${sub.code})`,
                message: `${sub.organization.shortName} — ${sub.title} telah ditandatangani ${stage} dan siap ditelaah.`,
                href: `/telaah/${sub.id}`,
                kind: 'ACTION',
              })),
            });
          }
        }

        return { submission: nextSub, signatureId: signature.id };
      }

      // REVISE path
      const nextStatus =
        stage === 'PEMBINA'
          ? 'REVISI_PEMBINA'
          : stage === 'BEM'
            ? 'REVISI_BEM'
            : 'REVISI_DEKANAT';

      const resetCycle = parsed.data.returnTo === 'PEMBINA';

      await tx.review.create({
        data: {
          submissionId: sub.id,
          reviewerId: auth.user.id,
          stage,
          decision: 'REVISE',
          returnTo: parsed.data.returnTo,
          notes: parsed.data.notes,
          approvalCycle: sub.approvalCycle,
        },
      });

      const nextSub = await tx.eventSubmission.update({
        where: { id: sub.id },
        data: {
          status: nextStatus,
          approvalCycle: resetCycle ? sub.approvalCycle + 1 : sub.approvalCycle,
          revisionDeadlineAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        },
        include: SUBMISSION_FULL_INCLUDE,
      });

      await tx.activityLog.create({
        data: {
          actorId: auth.user.id,
          actorName: auth.user.name,
          actorRole: auth.user.role,
          action: `REQUEST_REVISION_${stage}`,
          entity: 'reviews',
          entityCode: sub.code,
          description: `Meminta revisi pada ${sub.title} (kembali ke: ${
            resetCycle ? 'Dosen Pembina' : stage
          }).`,
          ipAddress: ip,
        },
      });

      await tx.notification.create({
        data: {
          userId: sub.submittedById,
          title: `Perlu Revisi dari ${stage} (${sub.code})`,
          message: parsed.data.notes,
          href: `/pengajuan/${sub.id}/edit`,
          kind: 'WARNING',
        },
      });

      return { submission: nextSub, signatureId: null };
    });

    metric('sipena.reviews.processed', 1, {
      outcome: 'success',
      stage,
      decision: parsed.data.decision,
    });

    return NextResponse.json({
      submission: serializeSubmission(result.submission),
      signatureId: result.signatureId,
    });
  } catch (err) {
    metric('sipena.reviews.processed', 1, { outcome: 'error' });
    console.error('[POST /api/submissions/[id]/review]', err);
    return NextResponse.json({ error: 'Gagal memproses keputusan telaah' }, { status: 500 });
  } finally {
    metric('sipena.reviews.duration_ms', performance.now() - startedAt);
  }
}
