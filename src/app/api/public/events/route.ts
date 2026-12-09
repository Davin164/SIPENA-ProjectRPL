import { metric } from '@vercel/functions';
import { NextResponse } from 'next/server';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';
import { PUBLIC_CAMPUS_EVENTS } from '@/lib/sample-data';
import { serializePublicEvent, SUBMISSION_FULL_INCLUDE } from '@/lib/submission-serializer';

export async function GET() {
  const startedAt = performance.now();

  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({
        source: 'fallback',
        events: PUBLIC_CAMPUS_EVENTS,
      });
    }

    const rows = await prisma.eventSubmission.findMany({
      where: { publishStatus: 'PUBLISHED' },
      include: SUBMISSION_FULL_INCLUDE,
      orderBy: { startAt: 'asc' },
    });

    metric('sipena.public.events_fetched', 1, { outcome: 'success' });

    return NextResponse.json({
      source: 'database',
      events: rows.map(serializePublicEvent),
    });
  } catch (err) {
    metric('sipena.public.events_fetched', 1, { outcome: 'error' });
    console.error('[GET /api/public/events]', err);
    return NextResponse.json({
      source: 'fallback',
      events: PUBLIC_CAMPUS_EVENTS,
    });
  } finally {
    metric('sipena.public.events.duration_ms', performance.now() - startedAt);
  }
}
