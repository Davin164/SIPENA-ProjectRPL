import { metric } from '@vercel/functions';
import { NextResponse } from 'next/server';
import { formatDateId, formatDateTimeWib, formatTimeRangeWib } from '@/lib/formatters';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';
import { createSupabaseServerClient, isSupabaseServerConfigured } from '@/lib/supabase/server';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface SupabaseSigRow {
  id: string;
  submission_id: string;
  stage: 'PEMBINA' | 'BEM' | 'DEKANAT_PROPOSAL';
  signer_name: string;
  signer_title: string;
  signer_code: string | null;
  signed_at: string;
  sha256: string;
  document_version: number;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ signatureId: string }> },
) {
  const startedAt = performance.now();
  const { signatureId } = await context.params;
  const cleanId = decodeURIComponent(signatureId ?? '').trim();

  try {
    if (!UUID_REGEX.test(cleanId)) {
      metric('sipena.verify.lookup', 1, { outcome: 'invalid_format' });
      return NextResponse.json(
        { found: false, error: 'Format ID Tanda Tangan Digital tidak valid' },
        { status: 404 },
      );
    }

    if (isDatabaseConfigured()) {
      const sig = await prisma.digitalSignature.findUnique({
        where: { id: cleanId },
        include: {
          submission: {
            include: {
              organization: { select: { name: true } },
              venue: { select: { name: true } },
              signatures: { orderBy: { signedAt: 'asc' } },
            },
          },
        },
      });

      if (!sig) {
        metric('sipena.verify.lookup', 1, { outcome: 'not_found' });
        return NextResponse.json({ found: false }, { status: 404 });
      }

      metric('sipena.verify.lookup', 1, { outcome: 'verified', driver: 'prisma' });

      return NextResponse.json({
        found: true,
        signature: {
          id: sig.id,
          stage: sig.stage,
          signerName: sig.signerName,
          signerTitle: sig.signerTitle,
          signerCode: sig.signerCode,
          signedAt: formatDateTimeWib(sig.signedAt),
          sha256: sig.sha256,
          documentVersion: sig.documentVersion,
        },
        submission: {
          id: sig.submission.id,
          code: sig.submission.code,
          title: sig.submission.title,
          organizationName: sig.submission.organization.name,
          eventDateLabel: formatDateId(sig.submission.startAt),
          eventTimeLabel: formatTimeRangeWib(sig.submission.startAt, sig.submission.endAt),
          venueName: sig.submission.venue?.name ?? 'Daring (Online)',
          signatures: sig.submission.signatures.map((item) => ({
            id: item.id,
            stage: item.stage,
            signerName: item.signerName,
            signerTitle: item.signerTitle,
            signedAt: formatDateTimeWib(item.signedAt),
            sha256: item.sha256,
            documentVersion: item.documentVersion,
          })),
        },
      });
    }

    // Live RLS-protected lookup directly from Supabase PostgreSQL
    if (isSupabaseServerConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data: sigRow, error } = await supabase
        .from('digital_signatures')
        .select(
          'id, submission_id, stage, signer_name, signer_title, signer_code, signed_at, sha256, document_version',
        )
        .eq('id', cleanId)
        .maybeSingle();

      if (error || !sigRow) {
        metric('sipena.verify.lookup', 1, { outcome: 'not_found' });
        return NextResponse.json({ found: false }, { status: 404 });
      }

      const typedSig = sigRow as unknown as SupabaseSigRow;
      const [{ data: subRow }, { data: allSigs }] = await Promise.all([
        supabase
          .from('event_submissions')
          .select('id, code, title, start_at, end_at, organizations(name), venues(name)')
          .eq('id', typedSig.submission_id)
          .maybeSingle(),
        supabase
          .from('digital_signatures')
          .select('id, stage, signer_name, signer_title, signed_at, sha256, document_version')
          .eq('submission_id', typedSig.submission_id)
          .order('signed_at', { ascending: true }),
      ]);

      const orgObj = Array.isArray(subRow?.organizations)
        ? subRow?.organizations[0]
        : subRow?.organizations;
      const venueObj = Array.isArray(subRow?.venues) ? subRow?.venues[0] : subRow?.venues;

      metric('sipena.verify.lookup', 1, { outcome: 'verified', driver: 'supabase_rls' });

      return NextResponse.json({
        found: true,
        signature: {
          id: typedSig.id,
          stage: typedSig.stage,
          signerName: typedSig.signer_name,
          signerTitle: typedSig.signer_title,
          signerCode: typedSig.signer_code,
          signedAt: formatDateTimeWib(new Date(typedSig.signed_at)),
          sha256: typedSig.sha256,
          documentVersion: typedSig.document_version,
        },
        submission: {
          id: subRow?.id ?? typedSig.submission_id,
          code: subRow?.code ?? 'DOKUMEN-TERVERIFIKASI',
          title: subRow?.title ?? 'Dokumen Kegiatan ORMAWA Fasilkom Unsri',
          organizationName:
            (orgObj as { name?: string } | null)?.name ?? 'ORMAWA/UKM Fasilkom Unsri',
          eventDateLabel: subRow?.start_at ? formatDateId(new Date(subRow.start_at)) : '-',
          eventTimeLabel:
            subRow?.start_at && subRow?.end_at
              ? formatTimeRangeWib(new Date(subRow.start_at), new Date(subRow.end_at))
              : '-',
          venueName: (venueObj as { name?: string } | null)?.name ?? 'Daring (Online)',
          signatures: ((allSigs ?? []) as unknown as SupabaseSigRow[]).map((item) => ({
            id: item.id,
            stage: item.stage,
            signerName: item.signer_name,
            signerTitle: item.signer_title,
            signedAt: formatDateTimeWib(new Date(item.signed_at)),
            sha256: item.sha256,
            documentVersion: item.document_version,
          })),
        },
      });
    }

    return NextResponse.json({ found: false }, { status: 404 });
  } catch (err) {
    metric('sipena.verify.lookup', 1, { outcome: 'error' });
    console.error('[GET /api/verify/[signatureId]]', err);
    return NextResponse.json({ found: false, error: 'Gagal memverifikasi dokumen' }, { status: 500 });
  } finally {
    metric('sipena.verify.duration_ms', performance.now() - startedAt);
  }
}
