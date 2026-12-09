import { metric } from '@vercel/functions';
import { NextResponse } from 'next/server';
import { getClientIp, requireApiAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { serializeSubmission, SUBMISSION_FULL_INCLUDE } from '@/lib/submission-serializer';
import { lpjVerifySchema } from '@/lib/validators';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const startedAt = performance.now();
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = lpjVerifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? SYSTEM_MESSAGES.REQUIRED_FIELD },
        { status: 400 },
      );
    }

    const sub = await prisma.eventSubmission.findUnique({ where: { id } });
    if (!sub) {
      return NextResponse.json({ error: 'Pengajuan tidak ditemukan' }, { status: 404 });
    }
    if (sub.status !== 'MENUNGGU_VERIFIKASI_LPJ_SPJ') {
      return NextResponse.json(
        { error: 'Pengajuan ini belum mengirim berkas LPJ/SPJ atau sudah selesai diverifikasi' },
        { status: 400 },
      );
    }

    const ip = getClientIp(request);
    const isArchive = parsed.data.decision === 'ARCHIVE';

    const updated = await prisma.$transaction(async (tx) => {
      await tx.review.create({
        data: {
          submissionId: sub.id,
          reviewerId: auth.user.id,
          stage: 'LPJ',
          decision: isArchive ? 'APPROVE' : 'REVISE',
          notes: parsed.data.notes || null,
          approvalCycle: sub.approvalCycle,
        },
      });

      const nextSub = await tx.eventSubmission.update({
        where: { id: sub.id },
        data: {
          status: isArchive ? 'SELESAI_ARSIP' : 'REVISI_LPJ_SPJ',
        },
        include: SUBMISSION_FULL_INCLUDE,
      });

      await tx.activityLog.create({
        data: {
          actorId: auth.user.id,
          actorName: auth.user.name,
          actorRole: auth.user.role,
          action: isArchive ? 'LPJ_VERIFIED_ARCHIVED' : 'LPJ_REVISION_REQUESTED',
          entity: 'event_submissions',
          entityCode: sub.code,
          description: isArchive
            ? `Menyetujui LPJ/SPJ dan mengarsipkan ${sub.title} (SELESAI_ARSIP).`
            : `Meminta revisi LPJ/SPJ untuk ${sub.title}.`,
          ipAddress: ip,
        },
      });

      await tx.notification.create({
        data: {
          userId: sub.submittedById,
          title: isArchive
            ? `LPJ/SPJ Disetujui & Diarsipkan (${sub.code})`
            : `Revisi LPJ/SPJ Diminta (${sub.code})`,
          message: isArchive
            ? `${sub.title} resmi selesai dan tercatat di arsip fakultas.`
            : parsed.data.notes,
          href: isArchive ? `/pengajuan/${sub.id}` : `/pengajuan/${sub.id}/lpj`,
          kind: isArchive ? 'SUCCESS' : 'WARNING',
        },
      });

      return nextSub;
    });

    metric('sipena.lpj.verified', 1, { outcome: 'success', decision: parsed.data.decision });
    return NextResponse.json({ submission: serializeSubmission(updated) });
  } catch (err) {
    metric('sipena.lpj.verified', 1, { outcome: 'error' });
    console.error('[POST /api/submissions/[id]/lpj/verify]', err);
    return NextResponse.json({ error: 'Gagal memverifikasi LPJ/SPJ' }, { status: 500 });
  } finally {
    metric('sipena.lpj.verify_duration_ms', performance.now() - startedAt);
  }
}
