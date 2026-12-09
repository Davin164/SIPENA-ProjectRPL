import { metric } from '@vercel/functions';
import { NextResponse } from 'next/server';
import {
  computePublicEventPhase,
  formatDateId,
  formatShortDateId,
  formatTimeRangeWib,
  getDayAndMonthParts,
  parseRundown,
} from '@/lib/formatters';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';
import { serializePublicEvent, SUBMISSION_FULL_INCLUDE } from '@/lib/submission-serializer';
import { createSupabaseServerClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import type { PublicCampusEvent } from '@/types/sipena';

interface SupabasePublicEventRow {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  event_mode: 'OFFLINE' | 'HYBRID' | 'ONLINE';
  target_participants: number;
  start_at: string;
  end_at: string;
  rundown: unknown;
  poster_url: string | null;
  status: string;
  published_at: string | null;
  updated_at: string;
  organizations: { name: string; short_name: string } | Array<{ name: string; short_name: string }> | null;
  venues:
    | { name: string; campus_area: 'Bukit' | 'Indralaya' | 'Daring' }
    | Array<{ name: string; campus_area: 'Bukit' | 'Indralaya' | 'Daring' }>
    | null;
}

function mapSupabaseEventRow(row: SupabasePublicEventRow): PublicCampusEvent {
  const startAt = new Date(row.start_at);
  const endAt = new Date(row.end_at);
  const publishedAt = new Date(row.published_at ?? row.updated_at);
  const { dayNumber, monthShort, year } = getDayAndMonthParts(startAt);
  const org = Array.isArray(row.organizations) ? row.organizations[0] : row.organizations;
  const venue = Array.isArray(row.venues) ? row.venues[0] : row.venues;

  return {
    id: row.id,
    code: row.code,
    title: row.title,
    summary: row.description,
    category: row.category,
    organizationShort: org?.short_name ?? 'ORMAWA',
    organizationName: org?.name ?? 'Organisasi Mahasiswa Fasilkom',
    publishStatus: 'PUBLISHED',
    publishedAt: formatShortDateId(publishedAt),
    posterUrl: row.poster_url || '/posters/semnas-rpl.jpg',
    phase: computePublicEventPhase(startAt, endAt, row.status),
    dayNumber,
    monthShort,
    year,
    dateLabel: formatDateId(startAt),
    timeLabel: formatTimeRangeWib(startAt, endAt),
    venueName: venue?.name ?? 'Daring (Online)',
    campusArea: venue?.campus_area ?? 'Daring',
    mode: row.event_mode,
    participants: row.target_participants,
    rundown: parseRundown(row.rundown as never),
  };
}

export async function GET() {
  const startedAt = performance.now();

  try {
    if (isDatabaseConfigured()) {
      const rows = await prisma.eventSubmission.findMany({
        where: { publishStatus: 'PUBLISHED' },
        include: SUBMISSION_FULL_INCLUDE,
        orderBy: { startAt: 'asc' },
      });

      metric('sipena.public.events_fetched', 1, { outcome: 'success', driver: 'prisma' });
      return NextResponse.json({
        events: rows.map(serializePublicEvent),
      });
    }

    // Live RLS-protected read directly from Supabase PostgreSQL (zero mock data)
    if (isSupabaseServerConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase
        .from('event_submissions')
        .select(
          'id, code, title, description, category, event_mode, target_participants, start_at, end_at, rundown, poster_url, status, published_at, updated_at, organizations(name, short_name), venues(name, campus_area)',
        )
        .eq('publish_status', 'PUBLISHED')
        .order('start_at', { ascending: true });

      if (error) {
        throw error;
      }

      metric('sipena.public.events_fetched', 1, { outcome: 'success', driver: 'supabase_rls' });
      return NextResponse.json({
        events: ((data ?? []) as unknown as SupabasePublicEventRow[]).map(mapSupabaseEventRow),
      });
    }

    return NextResponse.json({ events: [] });
  } catch (err) {
    metric('sipena.public.events_fetched', 1, { outcome: 'error' });
    console.error('[GET /api/public/events]', err);
    return NextResponse.json({ error: 'Gagal memuat jadwal event publik', events: [] }, { status: 500 });
  } finally {
    metric('sipena.public.events.duration_ms', performance.now() - startedAt);
  }
}
