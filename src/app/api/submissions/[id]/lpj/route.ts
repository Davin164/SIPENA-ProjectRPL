import { metric } from '@vercel/functions';
import { NextResponse } from 'next/server';
import { getClientIp, requireApiAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { serializeSubmission, SUBMISSION_FULL_INCLUDE } from '@/lib/submission-serializer';
import { lpjSubmitSchema } from '@/lib/validators';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const startedAt = performance.now();
  const auth = await requireApiAuth(['ORMAWA']);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = lpjSubmitSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? SYSTEM_MESSAGES.REQUIRED_FIELD },
        { status: 400 },
      );
    }

    const sub = await prisma.eventSubmission.findUnique({
      where: { id },
      include: { documents: { where: { type: { in: ['LPJ', 'SPJ'] } } } },
    });

    if (!sub) {
      return NextResponse.json({ error: 'Pengajuan tidak ditemukan' }, { status: 404 });
    }

    if (sub.organizationId !== auth.user.organizationId) {
      return NextResponse.json({ error: SYSTEM_MESSAGES.FORBIDDEN }, { status: 403 });
    }

    if (!['DISETUJUI', 'PELAKSANAAN', 'REVISI_LPJ_SPJ'].includes(sub.status)) {
      return NextResponse.json({ error: SYSTEM_MESSAGES.LPJ_NOT_ALLOWED }, { status: 400 });
    }

    const nextLpjVer =
      sub.documents.filter((d) => d.type === 'LPJ').reduce((m, d) => Math.max(m, d.version), 0) + 1;
    const nextSpjVer =
      sub.documents.filter((d) => d.type === 'SPJ').reduce((m, d) => Math.max(m, d.version), 0) + 1;
    const ip = getClientIp(request);

    const updated = await prisma.$transaction(async (tx) => {
      await tx.documentVersion.createMany({
        data: [
          {
            submissionId: sub.id,
            type: 'LPJ',
            version: nextLpjVer,
            fileName: parsed.data.lpjFileName,
            storagePath: parsed.data.lpjStoragePath ?? null,
            fileSizeBytes: parsed.data.lpjFileSizeBytes,
            sha256: parsed.data.lpjSha256,
            notes: parsed.data.notes || 'Laporan Pertanggungjawaban Kegiatan (PDF).',
            uploadedById: auth.user.id,
          },
          {
            submissionId: sub.id,
            type: 'SPJ',
            version: nextSpjVer,
            fileName: parsed.data.spjFileName,
            storagePath: parsed.data.spjStoragePath ?? null,
            fileSizeBytes: parsed.data.spjFileSizeBytes,
            sha256: parsed.data.spjSha256,
            notes: parsed.data.notes || 'Surat Pertanggungjawaban Keuangan (PDF).',
            uploadedById: auth.user.id,
          },
        ],
      });

      const nextSub = await tx.eventSubmission.update({
        where: { id: sub.id },
        data: {
          status: 'MENUNGGU_VERIFIKASI_LPJ_SPJ',
          phase: 'LPJ_SPJ',
        },
        include: SUBMISSION_FULL_INCLUDE,
      });

      await tx.activityLog.create({
        data: {
          actorId: auth.user.id,
          actorName: auth.user.name,
          actorRole: auth.user.role,
          action: 'LPJ_SPJ_SUBMITTED',
          entity: 'event_submissions',
          entityCode: sub.code,
          description: `Mengirim berkas LPJ v${nextLpjVer} dan SPJ v${nextSpjVer} ke Dekanat.`,
          ipAddress: ip,
          sha256: parsed.data.lpjSha256,
        },
      });

      const dekanats = await tx.user.findMany({
        where: { role: 'DEKANAT', isActive: true },
        select: { id: true },
      });
      if (dekanats.length > 0) {
        await tx.notification.createMany({
          data: dekanats.map((d) => ({
            userId: d.id,
            title: `LPJ/SPJ Masuk (${sub.code})`,
            message: `${sub.title} menunggu verifikasi LPJ & SPJ Dekanat.`,
            href: `/dekanat/lpj/${sub.id}`,
            kind: 'ACTION',
          })),
        });
      }

      return nextSub;
    });

    metric('sipena.lpj.submitted', 1, { outcome: 'success' });
    return NextResponse.json({ submission: serializeSubmission(updated) });
  } catch (err) {
    metric('sipena.lpj.submitted', 1, { outcome: 'error' });
    console.error('[POST /api/submissions/[id]/lpj]', err);
    return NextResponse.json({ error: 'Gagal mengirim berkas LPJ/SPJ' }, { status: 500 });
  } finally {
    metric('sipena.lpj.submit_duration_ms', performance.now() - startedAt);
  }
}
