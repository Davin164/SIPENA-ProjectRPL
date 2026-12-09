import { metric } from '@vercel/functions';
import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth';
import { computeSha256Hex } from '@/lib/formatters';
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { SYSTEM_MESSAGES } from '@/lib/status';

const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_DOC_TYPES = new Set(['PROPOSAL', 'LPJ', 'SPJ']);

export async function POST(request: Request) {
  const startedAt = performance.now();
  const auth = await requireApiAuth(['ORMAWA', 'PEMBINA', 'BEM', 'DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: 'Penyimpanan dokumen server belum dikonfigurasi' },
        { status: 503 },
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const docType = String(formData.get('type') ?? 'PROPOSAL').toUpperCase();

    if (!ALLOWED_DOC_TYPES.has(docType)) {
      return NextResponse.json({ error: 'Jenis dokumen tidak valid' }, { status: 400 });
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Berkas PDF wajib dipilih' }, { status: 400 });
    }

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      return NextResponse.json({ error: SYSTEM_MESSAGES.PDF_ONLY }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_PDF_BYTES) {
      return NextResponse.json({ error: SYSTEM_MESSAGES.MAX_SIZE_10MB }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    // Verify real PDF magic header (%PDF-) to reject spoofed file extensions
    if (buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      return NextResponse.json(
        { error: 'Konten berkas tidak valid. Pastikan file merupakan dokumen PDF asli.' },
        { status: 400 },
      );
    }

    const sha256 = computeSha256Hex(buffer);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
    const bucket = docType === 'LPJ' || docType === 'SPJ' ? 'lpj-spj-pdf' : 'proposals-pdf';
    const storagePath = `${auth.user.organizationId ?? auth.user.id}/${Date.now()}-${safeName}`;

    const admin = createSupabaseAdminClient();
    const { error: uploadErr } = await admin.storage.from(bucket).upload(storagePath, buffer, {
      contentType: 'application/pdf',
      upsert: false,
    });
    if (uploadErr) {
      console.error('[Upload Supabase Storage]', uploadErr.message);
      metric('sipena.documents.upload', 1, { outcome: 'storage_error', bucket });
      return NextResponse.json(
        { error: 'Gagal menyimpan berkas PDF ke penyimpanan server' },
        { status: 500 },
      );
    }

    metric('sipena.documents.upload', 1, { outcome: 'success', bucket });

    return NextResponse.json({
      fileName: file.name,
      fileSizeBytes: file.size,
      sha256,
      storagePath: `${bucket}/${storagePath}`,
    });
  } catch (err) {
    metric('sipena.documents.upload', 1, { outcome: 'error' });
    console.error('[POST /api/documents/upload]', err);
    return NextResponse.json({ error: 'Gagal memproses unggahan berkas' }, { status: 500 });
  } finally {
    metric('sipena.documents.upload.duration_ms', performance.now() - startedAt);
  }
}
