import { metric } from '@vercel/functions';
import { NextResponse } from 'next/server';
import { getClientIp, requireApiAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { serializeSubmission, SUBMISSION_FULL_INCLUDE } from '@/lib/submission-serializer';
import { reviseSubmissionSchema } from '@/lib/validators';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiAuth(['ORMAWA', 'PEMBINA', 'BEM', 'DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const sub = await prisma.eventSubmission.findUnique({
      where: { id },
      include: SUBMISSION_FULL_INCLUDE,
    });

    if (!sub) {
      return NextResponse.json({ error: 'Pengajuan tidak ditemukan' }, { status: 404 });
    }

    if (auth.user.role === 'ORMAWA' && sub.organizationId !== auth.user.organizationId) {
      return NextResponse.json({ error: SYSTEM_MESSAGES.FORBIDDEN }, { status: 403 });
    }
    if (auth.user.role === 'PEMBINA' && sub.organization.pembinaId !== auth.user.id) {
      return NextResponse.json({ error: SYSTEM_MESSAGES.FORBIDDEN }, { status: 403 });
    }

    return NextResponse.json({
      submission: serializeSubmission(sub),
      rawUpdatedAt: sub.updatedAt.toISOString(),
    });
  } catch (err) {
    console.error('[GET /api/submissions/[id]]', err);
    return NextResponse.json({ error: 'Gagal memuat detail pengajuan' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const startedAt = performance.now();
  const auth = await requireApiAuth(['ORMAWA', 'DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const action = String(body?.action ?? '');

    const sub = await prisma.eventSubmission.findUnique({
      where: { id },
      include: {
        organization: { select: { id: true, shortName: true, pembinaId: true } },
        slot: true,
        reviews: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });

    if (!sub) {
      return NextResponse.json({ error: 'Pengajuan tidak ditemukan' }, { status: 404 });
    }

    if (auth.user.role === 'ORMAWA' && sub.organizationId !== auth.user.organizationId) {
      return NextResponse.json({ error: SYSTEM_MESSAGES.FORBIDDEN }, { status: 403 });
    }

    const ip = getClientIp(request);

    if (action === 'CANCEL') {
      if (sub.status === 'SELESAI_ARSIP' || sub.status === 'DIBATALKAN') {
        return NextResponse.json({ error: 'Pengajuan tidak dapat dibatalkan pada status ini' }, { status: 400 });
      }

      const updated = await prisma.$transaction(async (tx) => {
        if (sub.slot) {
          await tx.venueSlot.update({
            where: { id: sub.slot.id },
            data: { isActive: false, slotType: 'RELEASED' },
          });
        }

        const nextSub = await tx.eventSubmission.update({
          where: { id: sub.id },
          data: {
            status: 'DIBATALKAN',
            publishStatus: 'UNPUBLISHED',
          },
          include: SUBMISSION_FULL_INCLUDE,
        });

        await tx.activityLog.create({
          data: {
            actorId: auth.user.id,
            actorName: auth.user.name,
            actorRole: auth.user.role,
            action: 'SUBMISSION_CANCELLED_SLOT_RELEASED',
            entity: 'event_submissions',
            entityCode: sub.code,
            description: `Membatalkan pengajuan ${sub.title} dan melepas kunci slot ruangan.`,
            ipAddress: ip,
          },
        });

        return nextSub;
      });

      metric('sipena.submissions.updated', 1, { action: 'cancel', outcome: 'success' });
      return NextResponse.json({ submission: serializeSubmission(updated) });
    }

    if (action === 'REVISE') {
      if (!sub.status.startsWith('REVISI_')) {
        return NextResponse.json(
          { error: 'Pengajuan ini tidak sedang berada pada status revisi' },
          { status: 400 },
        );
      }

      const parsed = reviseSubmissionSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? SYSTEM_MESSAGES.REQUIRED_FIELD },
          { status: 400 },
        );
      }

      const latestRev = sub.reviews[0];
      let nextStatus: 'REVIEW_PEMBINA' | 'REVIEW_BEM' | 'REVIEW_DEKANAT' = 'REVIEW_PEMBINA';
      if (latestRev?.returnTo === 'PEMBINA') {
        nextStatus = 'REVIEW_PEMBINA';
      } else if (sub.status === 'REVISI_BEM') {
        nextStatus = 'REVIEW_BEM';
      } else if (sub.status === 'REVISI_DEKANAT') {
        nextStatus = 'REVIEW_DEKANAT';
      }

      const nextVersion = sub.versionCount + 1;

      const updated = await prisma.$transaction(async (tx) => {
        await tx.documentVersion.create({
          data: {
            submissionId: sub.id,
            type: 'PROPOSAL',
            version: nextVersion,
            fileName: parsed.data.proposalFileName,
            storagePath: parsed.data.proposalStoragePath ?? null,
            fileSizeBytes: parsed.data.proposalFileSizeBytes,
            sha256: parsed.data.proposalSha256,
            isSigned: false,
            notes: parsed.data.revisionSummary,
            uploadedById: auth.user.id,
          },
        });

        const nextSub = await tx.eventSubmission.update({
          where: { id: sub.id },
          data: {
            title: parsed.data.title ?? sub.title,
            description: parsed.data.description ?? sub.description,
            status: nextStatus,
            versionCount: nextVersion,
            revisionDeadlineAt: null,
          },
          include: SUBMISSION_FULL_INCLUDE,
        });

        await tx.activityLog.create({
          data: {
            actorId: auth.user.id,
            actorName: auth.user.name,
            actorRole: auth.user.role,
            action: 'PROPOSAL_REVISION_SUBMITTED',
            entity: 'document_versions',
            entityCode: sub.code,
            description: `Mengunggah revisi proposal v${nextVersion} dan mengirim ulang ke ${nextStatus}.`,
            ipAddress: ip,
            sha256: parsed.data.proposalSha256,
          },
        });

        return nextSub;
      });

      metric('sipena.submissions.updated', 1, { action: 'revise', outcome: 'success' });
      return NextResponse.json({ submission: serializeSubmission(updated) });
    }

    return NextResponse.json({ error: 'Aksi tidak dikenal' }, { status: 400 });
  } catch (err) {
    metric('sipena.submissions.updated', 1, { outcome: 'error' });
    console.error('[PATCH /api/submissions/[id]]', err);
    return NextResponse.json({ error: 'Gagal memperbarui pengajuan' }, { status: 500 });
  } finally {
    metric('sipena.submissions.update_duration_ms', performance.now() - startedAt);
  }
}
