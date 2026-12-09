import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiAuth(['ORMAWA', 'PEMBINA', 'BEM', 'DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const doc = await prisma.documentVersion.findUnique({
      where: { id },
      include: {
        submission: {
          include: {
            organization: { select: { id: true, pembinaId: true } },
          },
        },
      },
    });

    if (!doc) {
      return NextResponse.json({ error: 'Dokumen tidak ditemukan' }, { status: 404 });
    }

    // Strict IDOR & RBAC ownership check
    if (
      auth.user.role === 'ORMAWA' &&
      doc.submission.organizationId !== auth.user.organizationId
    ) {
      return NextResponse.json({ error: SYSTEM_MESSAGES.FORBIDDEN }, { status: 403 });
    }
    if (
      auth.user.role === 'PEMBINA' &&
      doc.submission.organization.pembinaId !== auth.user.id
    ) {
      return NextResponse.json({ error: SYSTEM_MESSAGES.FORBIDDEN }, { status: 403 });
    }

    if (!doc.storagePath || !isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: 'Berkas PDF belum tersedia di penyimpanan cloud untuk dokumen ini' },
        { status: 404 },
      );
    }

    const slashIdx = doc.storagePath.indexOf('/');
    if (slashIdx === -1) {
      return NextResponse.json({ error: 'Lokasi penyimpanan berkas tidak valid' }, { status: 400 });
    }

    const bucket = doc.storagePath.slice(0, slashIdx);
    const objectPath = doc.storagePath.slice(slashIdx + 1);

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.storage
      .from(bucket)
      .createSignedUrl(objectPath, 60, { download: doc.fileName });

    if (error || !data?.signedUrl) {
      console.error('[GET /api/documents/[id]/download]', error?.message);
      return NextResponse.json({ error: 'Gagal membuat tautan unduhan aman' }, { status: 500 });
    }

    return NextResponse.json({ url: data.signedUrl, fileName: doc.fileName });
  } catch (err) {
    console.error('[GET /api/documents/[id]/download]', err);
    return NextResponse.json({ error: 'Gagal memproses unduhan berkas' }, { status: 500 });
  }
}
