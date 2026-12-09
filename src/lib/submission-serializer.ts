import type { Prisma } from '@prisma/client';
import {
  computePublicEventPhase,
  formatDateId,
  formatDateTimeWib,
  formatFileSize,
  formatShortDateId,
  formatTimeRangeWib,
  getDayAndMonthParts,
  parseRundown,
} from '@/lib/formatters';
import type { PublicCampusEvent, SubmissionItem } from '@/types/sipena';

export const SUBMISSION_FULL_INCLUDE = {
  organization: {
    select: { id: true, name: true, shortName: true, pembinaId: true },
  },
  venue: {
    select: { id: true, code: true, name: true, building: true, campusArea: true, capacity: true },
  },
  slot: true,
  documents: {
    include: { uploadedBy: { select: { name: true } } },
    orderBy: [{ version: 'desc' as const }, { createdAt: 'desc' as const }],
  },
  reviews: {
    include: { reviewer: { select: { name: true, role: true } } },
    orderBy: { createdAt: 'desc' as const },
  },
  signatures: {
    orderBy: { signedAt: 'asc' as const },
  },
  submittedBy: {
    select: { name: true },
  },
} satisfies Prisma.EventSubmissionInclude;

export type SubmissionWithRelations = Prisma.EventSubmissionGetPayload<{
  include: typeof SUBMISSION_FULL_INCLUDE;
}>;

export function serializeSubmission(sub: SubmissionWithRelations): SubmissionItem {
  const latestRev = sub.reviews.find((r) => r.decision === 'REVISE');
  const pembinaApprove = sub.reviews.find((r) => r.stage === 'PEMBINA' && r.decision === 'APPROVE');
  const bemApprove = sub.reviews.find((r) => r.stage === 'BEM' && r.decision === 'APPROVE');

  const timeline: SubmissionItem['timeline'] = [
    {
      id: `tl-create-${sub.id}`,
      kind: 'STATUS',
      title: sub.slot
        ? 'Pengajuan dikirim & slot ruangan dikunci (HOLD)'
        : 'Pengajuan kegiatan dibuat',
      actor: sub.submittedBy.name,
      role: 'ORMAWA',
      timestamp: formatDateTimeWib(sub.createdAt),
    },
    ...sub.reviews
      .slice()
      .reverse()
      .map((r) => ({
        id: `tl-rev-${r.id}`,
        kind: (r.decision === 'REVISE' ? 'REVIEW' : 'STATUS') as 'REVIEW' | 'STATUS',
        title:
          r.decision === 'REVISE'
            ? `Revisi diminta oleh ${r.stage}`
            : `Telaah disetujui oleh ${r.stage}`,
        actor: r.reviewer.name,
        role: r.reviewer.role,
        timestamp: formatDateTimeWib(r.createdAt),
        note: r.notes ?? undefined,
      })),
    ...sub.signatures.map((sig) => ({
      id: `tl-sig-${sig.id}`,
      kind: 'SIGNATURE' as const,
      title: `Stempel TTD QR dibubuhkan (${sig.stage === 'DEKANAT_PROPOSAL' ? 'Dekanat Final' : sig.stage})`,
      actor: sig.signerName,
      role: (sig.stage === 'DEKANAT_PROPOSAL' ? 'DEKANAT' : sig.stage) as
        | 'PEMBINA'
        | 'BEM'
        | 'DEKANAT',
      timestamp: formatDateTimeWib(sig.signedAt),
    })),
  ];

  const now = Date.now();
  const revisionDeadlineDays = sub.revisionDeadlineAt
    ? Math.max(0, Math.ceil((sub.revisionDeadlineAt.getTime() - now) / (1000 * 60 * 60 * 24)))
    : undefined;

  return {
    id: sub.id,
    code: sub.code,
    title: sub.title,
    description: sub.description,
    category: sub.category,
    organizationId: sub.organization.id,
    organizationName: sub.organization.name,
    organizationShort: sub.organization.shortName,
    targetParticipants: sub.targetParticipants,
    eventMode: sub.eventMode,
    onlineLink: sub.onlineLink ?? undefined,
    startAtIso: sub.startAt.toISOString(),
    endAtIso: sub.endAt.toISOString(),
    eventDateLabel: formatDateId(sub.startAt),
    eventTimeLabel: formatTimeRangeWib(sub.startAt, sub.endAt),
    venueId: sub.venue?.id ?? null,
    venueName: sub.venue?.name ?? 'Daring (Online)',
    venueCode: sub.venue?.code ?? undefined,
    campusArea: sub.venue?.campusArea ?? 'Daring',
    slotStatus: sub.slot?.isActive ? sub.slot.slotType : undefined,
    status: sub.status,
    phase: sub.phase === 'LPJ_SPJ' ? 'LPJ' : 'PROPOSAL',
    versionCount: sub.versionCount,
    approvalCycle: sub.approvalCycle,
    updatedAtLabel: formatDateTimeWib(sub.updatedAt),
    revisionDeadlineDays,
    lpjDeadlineLabel: sub.lpjDeadlineAt ? formatShortDateId(sub.lpjDeadlineAt) : undefined,
    lpjOverdue: sub.lpjDeadlineAt
      ? sub.lpjDeadlineAt.getTime() < now && sub.status !== 'SELESAI_ARSIP'
      : false,
    pembinaNote: pembinaApprove?.notes ?? undefined,
    bemNote: bemApprove?.notes ?? undefined,
    latestRevisionNote: latestRev
      ? {
          stage: latestRev.stage === 'PEMBINA' ? 'Dosen Pembina' : latestRev.stage,
          reviewer: latestRev.reviewer.name,
          date: formatDateTimeWib(latestRev.createdAt),
          note: latestRev.notes ?? '',
        }
      : undefined,
    rundown: parseRundown(sub.rundown),
    documents: sub.documents.map((d) => ({
      id: d.id,
      type: d.type,
      version: d.version,
      fileName: d.fileName,
      fileSizeLabel: formatFileSize(d.fileSizeBytes),
      isSigned: d.isSigned,
      signedStage: d.signedStage ?? undefined,
      sha256: d.sha256,
      storagePath: d.storagePath,
      uploadedAt: formatDateTimeWib(d.createdAt),
      uploadedBy: d.uploadedBy.name,
      notes: d.notes ?? '',
    })),
    signatures: sub.signatures.map((sig) => ({
      id: sig.id,
      stage: sig.stage,
      signerName: sig.signerName,
      signerTitle: sig.signerTitle,
      signerCode: sig.signerCode,
      signedAt: formatDateTimeWib(sig.signedAt),
      sha256: sig.sha256,
      documentVersion: sig.documentVersion,
    })),
    timeline,
  };
}

export function serializePublicEvent(sub: SubmissionWithRelations): PublicCampusEvent {
  const { dayNumber, monthShort, year } = getDayAndMonthParts(sub.startAt);
  return {
    id: sub.id,
    code: sub.code,
    title: sub.title,
    summary: sub.description,
    category: sub.category,
    organizationShort: sub.organization.shortName,
    organizationName: sub.organization.name,
    publishStatus: 'PUBLISHED',
    publishedAt: formatShortDateId(sub.publishedAt ?? sub.updatedAt),
    posterUrl: sub.posterUrl || '/posters/semnas-rpl.jpg',
    phase: computePublicEventPhase(sub.startAt, sub.endAt, sub.status),
    dayNumber,
    monthShort,
    year,
    dateLabel: formatDateId(sub.startAt),
    timeLabel: formatTimeRangeWib(sub.startAt, sub.endAt),
    venueName: sub.venue?.name ?? 'Daring (Online)',
    campusArea: sub.venue?.campusArea ?? 'Daring',
    mode: sub.eventMode,
    participants: sub.targetParticipants,
    rundown: parseRundown(sub.rundown),
  };
}
