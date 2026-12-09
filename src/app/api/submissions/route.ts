import { Prisma } from '@prisma/client';
import { metric } from '@vercel/functions';
import { NextResponse } from 'next/server';
import { getClientIp, requireApiAuth } from '@/lib/auth';
import {
  formatDateId,
  formatTimeRangeWib,
  isSlotOverlapError,
  parseWibDateTime,
} from '@/lib/formatters';
import { prisma } from '@/lib/prisma';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { serializeSubmission, SUBMISSION_FULL_INCLUDE } from '@/lib/submission-serializer';
import { createSubmissionSchema } from '@/lib/validators';

const VALID_SUBMISSION_STATUSES = new Set([
  'DRAFT',
  'REVIEW_PEMBINA',
  'REVISI_PEMBINA',
  'REVIEW_BEM',
  'REVISI_BEM',
  'REVIEW_DEKANAT',
  'REVISI_DEKANAT',
  'DISETUJUI',
  'PELAKSANAAN',
  'MENUNGGU_VERIFIKASI_LPJ_SPJ',
  'REVISI_LPJ_SPJ',
  'SELESAI_ARSIP',
  'DIBATALKAN',
]);

export async function GET(request: Request) {
  const auth = await requireApiAuth(['ORMAWA', 'PEMBINA', 'BEM', 'DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get('status');
    const q = searchParams.get('q')?.trim();
    const queue = searchParams.get('queue') === 'true';

    const where: Prisma.EventSubmissionWhereInput = {};

    if (auth.user.role === 'ORMAWA') {
      if (!auth.user.organizationId) {
        return NextResponse.json({ submissions: [] });
      }
      where.organizationId = auth.user.organizationId;
    } else if (auth.user.role === 'PEMBINA') {
      where.organization = { pembinaId: auth.user.id };
      if (queue) where.status = 'REVIEW_PEMBINA';
    } else if (auth.user.role === 'BEM') {
      if (queue) where.status = 'REVIEW_BEM';
    } else if (auth.user.role === 'DEKANAT') {
      if (queue) where.status = 'REVIEW_DEKANAT';
    }

    if (statusParam && statusParam !== 'ALL') {
      if (!VALID_SUBMISSION_STATUSES.has(statusParam)) {
        return NextResponse.json({ error: 'Filter status tidak valid' }, { status: 400 });
      }
      where.status = statusParam as Prisma.EnumSubmissionStatusFilter<'EventSubmission'>;
    }

    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { code: { contains: q, mode: 'insensitive' } },
        { organization: { name: { contains: q, mode: 'insensitive' } } },
        { organization: { shortName: { contains: q, mode: 'insensitive' } } },
      ];
    }

    const rows = await prisma.eventSubmission.findMany({
      where,
      include: SUBMISSION_FULL_INCLUDE,
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({
      submissions: rows.map(serializeSubmission),
    });
  } catch (err) {
    console.error('[GET /api/submissions]', err);
    return NextResponse.json({ error: 'Gagal memuat daftar pengajuan' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const startedAt = performance.now();
  const auth = await requireApiAuth(['ORMAWA']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = createSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? SYSTEM_MESSAGES.REQUIRED_FIELD,
          issues: parsed.error.issues,
        },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const organizationId = auth.user.organizationId;
    if (!organizationId) {
      return NextResponse.json(
        { error: 'Akun Anda belum terhubung dengan organisasi/UKM resmi' },
        { status: 400 },
      );
    }

    const activePeriod = await prisma.academicPeriod.findFirst({
      where: { isActive: true },
    });
    if (!activePeriod) {
      return NextResponse.json({ error: SYSTEM_MESSAGES.OUTSIDE_PERIOD }, { status: 400 });
    }

    const startAt = parseWibDateTime(data.eventDate, data.startTime);
    const endAt = parseWibDateTime(data.eventDate, data.endTime);

    if (startAt < activePeriod.startDate || endAt > activePeriod.endDate) {
      return NextResponse.json({ error: SYSTEM_MESSAGES.OUTSIDE_PERIOD }, { status: 400 });
    }

    // Validate venue existence & capacity when OFFLINE / HYBRID
    let venue = null;
    if (data.eventMode !== 'ONLINE' && data.venueId) {
      venue = await prisma.venue.findUnique({ where: { id: data.venueId } });
      if (!venue || !venue.isActive) {
        return NextResponse.json({ error: 'Gedung / ruangan tidak ditemukan atau nonaktif' }, { status: 400 });
      }
      if (data.targetParticipants > venue.capacity) {
        return NextResponse.json(
          {
            error: `Target peserta (${data.targetParticipants} orang) melebihi kapasitas ${venue.name} (${venue.capacity} orang).`,
          },
          { status: 400 },
        );
      }
    }

    const org = await prisma.organization.findUnique({
      where: { id: organizationId },
      select: { id: true, shortName: true, pembinaId: true },
    });
    if (!org) {
      return NextResponse.json({ error: 'Organisasi tidak ditemukan' }, { status: 404 });
    }

    const ip = getClientIp(request);
    const year = new Date().getFullYear();

    const created = await prisma.$transaction(
      async (tx) => {
        // Collision-safe sequential code inside Serializable transaction
        const latest = await tx.eventSubmission.findFirst({
          where: { code: { startsWith: `EVT-${year}-` } },
          orderBy: { code: 'desc' },
          select: { code: true },
        });
        const lastSeq = latest ? Number(latest.code.split('-')[2] ?? 0) : 0;
        const nextSeq = Number.isFinite(lastSeq) ? lastSeq + 1 : 1;
        const code = `EVT-${year}-${String(nextSeq).padStart(4, '0')}`;

        // Explicit application-level overlap check first (provides rich conflict details),
        // reinforced by PostgreSQL EXCLUDE USING gist (venue_slots_no_overlap) for race conditions!
        if (venue && !data.asDraft) {
          const conflicting = await tx.venueSlot.findFirst({
            where: {
              venueId: venue.id,
              isActive: true,
              startAt: { lt: endAt },
              endAt: { gt: startAt },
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
        }

        const sub = await tx.eventSubmission.create({
          data: {
            code,
            title: data.title,
            description: data.description,
            category: data.category,
            eventMode: data.eventMode,
            onlineLink: data.onlineLink || null,
            targetParticipants: data.targetParticipants,
            organizationId: org.id,
            submittedById: auth.user.id,
            periodId: activePeriod.id,
            venueId: venue?.id ?? null,
            startAt,
            endAt,
            rundown: data.rundown,
            posterUrl: data.posterUrl || '/posters/semnas-rpl.jpg',
            publishStatus: 'UNPUBLISHED',
            status: data.asDraft ? 'DRAFT' : 'REVIEW_PEMBINA',
            phase: 'PROPOSAL',
            versionCount: 1,
          },
        });

        // Lock venue slot (HOLD) atomically when submitting (not draft)
        if (venue && !data.asDraft) {
          await tx.venueSlot.create({
            data: {
              venueId: venue.id,
              submissionId: sub.id,
              slotType: 'HOLD',
              startAt,
              endAt,
              title: `${org.shortName} — ${data.title}`,
              isActive: true,
              createdById: auth.user.id,
            },
          });
        }

        await tx.documentVersion.create({
          data: {
            submissionId: sub.id,
            type: 'PROPOSAL',
            version: 1,
            fileName: data.proposalFileName,
            storagePath: data.proposalStoragePath ?? null,
            fileSizeBytes: data.proposalFileSizeBytes,
            sha256: data.proposalSha256,
            isSigned: false,
            notes: data.asDraft ? 'Disimpan sebagai draft.' : 'Pengajuan proposal awal.',
            uploadedById: auth.user.id,
          },
        });

        await tx.activityLog.create({
          data: {
            actorId: auth.user.id,
            actorName: auth.user.name,
            actorRole: auth.user.role,
            action: data.asDraft ? 'SUBMISSION_DRAFT_SAVED' : 'SUBMISSION_CREATED_SLOT_HOLD',
            entity: 'event_submissions',
            entityCode: code,
            description: venue
              ? `Mengajukan ${data.title} dan mengunci sementara (HOLD) ${venue.name}.`
              : `Mengajukan kegiatan daring ${data.title}.`,
            ipAddress: ip,
            sha256: data.proposalSha256,
          },
        });

        if (!data.asDraft && org.pembinaId) {
          await tx.notification.create({
            data: {
              userId: org.pembinaId,
              title: `Pengajuan Baru dari ${org.shortName}`,
              message: `${data.title} (${code}) menunggu telaah & TTD QR Dosen Pembina.`,
              href: `/telaah/${sub.id}`,
              kind: 'ACTION',
            },
          });
        }

        return tx.eventSubmission.findUniqueOrThrow({
          where: { id: sub.id },
          include: SUBMISSION_FULL_INCLUDE,
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    metric('sipena.submissions.created', 1, {
      outcome: 'success',
      mode: data.eventMode,
    });

    return NextResponse.json(
      { submission: serializeSubmission(created) },
      { status: 201 },
    );
  } catch (err: unknown) {
    const custom = err as { code?: string; conflict?: { title: string; startAt: Date; endAt: Date; venue: { name: string } } };
    if (custom?.code === 'SLOT_CONFLICT' || isSlotOverlapError(err)) {
      metric('sipena.submissions.created', 1, { outcome: 'slot_conflict' });
      const alternatives = await prisma.venue.findMany({
        where: { isActive: true },
        select: { id: true, name: true, building: true, capacity: true },
        take: 4,
      });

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
          alternatives,
        },
        { status: 409 },
      );
    }

    metric('sipena.submissions.created', 1, { outcome: 'error' });
    console.error('[POST /api/submissions]', err);
    return NextResponse.json({ error: 'Gagal menyimpan pengajuan kegiatan' }, { status: 500 });
  } finally {
    metric('sipena.submissions.create_duration_ms', performance.now() - startedAt);
  }
}
