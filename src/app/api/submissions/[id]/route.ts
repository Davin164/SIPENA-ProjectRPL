import { Prisma } from '@prisma/client';
import { metric } from '@vercel/functions';
import { NextResponse } from 'next/server';
import { getClientIp, requireApiAuth } from '@/lib/auth';
import { formatDateId, formatTimeRangeWib, isSlotOverlapError } from '@/lib/formatters';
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
        venue: true,
        slot: true,
        documents: { where: { type: 'PROPOSAL' }, take: 1 },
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
        return NextResponse.json(
          { error: 'Pengajuan tidak dapat dibatalkan pada status ini' },
          { status: 400 },
        );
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

    if (action === 'SUBMIT_DRAFT') {
      if (auth.user.role !== 'ORMAWA') {
        return NextResponse.json({ error: SYSTEM_MESSAGES.FORBIDDEN }, { status: 403 });
      }
      if (sub.status !== 'DRAFT') {
        return NextResponse.json(
          { error: 'Hanya pengajuan berstatus DRAFT yang dapat dikirim ke Dosen Pembina' },
          { status: 400 },
        );
      }
      if (sub.documents.length === 0) {
        return NextResponse.json(
          { error: 'Unggah berkas Proposal PDF terlebih dahulu sebelum mengirim pengajuan' },
          { status: 400 },
        );
      }

      const updated = await prisma.$transaction(
        async (tx) => {
          if (sub.venue && !sub.slot) {
            const conflicting = await tx.venueSlot.findFirst({
              where: {
                venueId: sub.venue.id,
                isActive: true,
                startAt: { lt: sub.endAt },
                endAt: { gt: sub.startAt },
              },
              include: { venue: true },
            });
            if (conflicting) {
              const conflictErr = new Error(SYSTEM_MESSAGES.SCHEDULE_CONFLICT) as Error & {
                code?: string;
                conflict?: typeof conflicting;
              };
              conflictErr.code = 'SLOT_CONFLICT';
              conflictErr.conflict = conflicting;
              throw conflictErr;
            }

            await tx.venueSlot.create({
              data: {
                venueId: sub.venue.id,
                submissionId: sub.id,
                slotType: 'HOLD',
                startAt: sub.startAt,
                endAt: sub.endAt,
                title: `${sub.organization.shortName} — ${sub.title}`,
                isActive: true,
                createdById: auth.user.id,
              },
            });
          }

          const nextSub = await tx.eventSubmission.update({
            where: { id: sub.id },
            data: { status: 'REVIEW_PEMBINA' },
            include: SUBMISSION_FULL_INCLUDE,
          });

          await tx.activityLog.create({
            data: {
              actorId: auth.user.id,
              actorName: auth.user.name,
              actorRole: auth.user.role,
              action: 'DRAFT_SUBMITTED_SLOT_HOLD',
              entity: 'event_submissions',
              entityCode: sub.code,
              description: `Mengirim draft ${sub.title} ke Dosen Pembina dan mengunci slot (HOLD).`,
              ipAddress: ip,
            },
          });

          if (sub.organization.pembinaId) {
            await tx.notification.create({
              data: {
                userId: sub.organization.pembinaId,
                title: `Pengajuan Baru dari ${sub.organization.shortName}`,
                message: `${sub.title} (${sub.code}) menunggu telaah & TTD QR Dosen Pembina.`,
                href: `/telaah/${sub.id}`,
                kind: 'ACTION',
              },
            });
          }

          return nextSub;
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );

      metric('sipena.submissions.updated', 1, { action: 'submit_draft', outcome: 'success' });
      return NextResponse.json({ submission: serializeSubmission(updated) });
    }

    if (action === 'REVISE') {
      if (auth.user.role !== 'ORMAWA') {
        return NextResponse.json({ error: SYSTEM_MESSAGES.FORBIDDEN }, { status: 403 });
      }
      if (!sub.status.startsWith('REVISI_') && sub.status !== 'DRAFT') {
        return NextResponse.json(
          { error: 'Pengajuan ini tidak sedang berada pada status revisi atau draft' },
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
      if (sub.status === 'DRAFT' || latestRev?.returnTo === 'PEMBINA') {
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

        // Notify target stage reviewers
        if (nextStatus === 'REVIEW_PEMBINA' && sub.organization.pembinaId) {
          await tx.notification.create({
            data: {
              userId: sub.organization.pembinaId,
              title: `Revisi Proposal v${nextVersion} (${sub.code})`,
              message: `${sub.organization.shortName} telah mengirim revisi untuk ${nextSub.title}.`,
              href: `/telaah/${sub.id}`,
              kind: 'ACTION',
            },
          });
        } else if (nextStatus === 'REVIEW_BEM' || nextStatus === 'REVIEW_DEKANAT') {
          const targetRole = nextStatus === 'REVIEW_BEM' ? 'BEM' : 'DEKANAT';
          const reviewers = await tx.user.findMany({
            where: { role: targetRole, isActive: true },
            select: { id: true },
          });
          if (reviewers.length > 0) {
            await tx.notification.createMany({
              data: reviewers.map((r) => ({
                userId: r.id,
                title: `Revisi Proposal v${nextVersion} (${sub.code})`,
                message: `${sub.organization.shortName} mengirim ulang revisi untuk ${nextSub.title}.`,
                href: `/telaah/${sub.id}`,
                kind: 'ACTION',
              })),
            });
          }
        }

        return nextSub;
      });

      metric('sipena.submissions.updated', 1, { action: 'revise', outcome: 'success' });
      return NextResponse.json({ submission: serializeSubmission(updated) });
    }

    return NextResponse.json({ error: 'Aksi tidak dikenal' }, { status: 400 });
  } catch (err: unknown) {
    const custom = err as {
      code?: string;
      conflict?: { title: string; startAt: Date; endAt: Date; venue: { name: string } };
    };
    if (custom?.code === 'SLOT_CONFLICT' || isSlotOverlapError(err)) {
      metric('sipena.submissions.updated', 1, { outcome: 'slot_conflict' });
      return NextResponse.json(
        {
          error: SYSTEM_MESSAGES.SCHEDULE_CONFLICT,
          code: 'SLOT_CONFLICT',
          conflict: custom.conflict
            ? {
                title: custom.conflict.title,
                venueName: custom.conflict.venue.name,
                dateLabel: formatDateId(custom.conflict.startAt),
                timeLabel: formatTimeRangeWib(custom.conflict.startAt, custom.conflict.endAt),
              }
            : null,
        },
        { status: 409 },
      );
    }

    metric('sipena.submissions.updated', 1, { outcome: 'error' });
    console.error('[PATCH /api/submissions/[id]]', err);
    return NextResponse.json({ error: 'Gagal memperbarui pengajuan' }, { status: 500 });
  } finally {
    metric('sipena.submissions.update_duration_ms', performance.now() - startedAt);
  }
}
