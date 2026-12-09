import { metric } from '@vercel/functions';
import { NextResponse } from 'next/server';
import { formatDateId, formatDateTimeWib, formatTimeRangeWib } from '@/lib/formatters';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';
import { SAMPLE_SUBMISSIONS } from '@/lib/sample-data';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

    if (!isDatabaseConfigured()) {
      for (const sub of SAMPLE_SUBMISSIONS) {
        const sig = sub.signatures.find((s) => s.id.toLowerCase() === cleanId.toLowerCase());
        if (sig) {
          return NextResponse.json({
            found: true,
            source: 'fallback',
            signature: sig,
            submission: {
              id: sub.id,
              code: sub.code,
              title: sub.title,
              organizationName: sub.organizationName,
              eventDateLabel: sub.eventDateLabel,
              eventTimeLabel: sub.eventTimeLabel,
              venueName: sub.venueName,
              signatures: sub.signatures,
            },
          });
        }
      }
      return NextResponse.json({ found: false }, { status: 404 });
    }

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

    metric('sipena.verify.lookup', 1, { outcome: 'verified' });

    return NextResponse.json({
      found: true,
      source: 'database',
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
  } catch (err) {
    metric('sipena.verify.lookup', 1, { outcome: 'error' });
    console.error('[GET /api/verify/[signatureId]]', err);
    return NextResponse.json({ found: false, error: 'Gagal memverifikasi dokumen' }, { status: 500 });
  } finally {
    metric('sipena.verify.duration_ms', performance.now() - startedAt);
  }
}
