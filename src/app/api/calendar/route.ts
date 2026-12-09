import { metric } from '@vercel/functions';
import { NextResponse } from 'next/server';
import { getClientIp, requireApiAuth } from '@/lib/auth';
import { isSlotOverlapError, parseWibDateTime } from '@/lib/formatters';
import { prisma } from '@/lib/prisma';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { blockSlotSchema } from '@/lib/validators';

export async function GET() {
  const auth = await requireApiAuth(['ORMAWA', 'PEMBINA', 'BEM', 'DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const [venues, slots] = await Promise.all([
      prisma.venue.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
      }),
      prisma.venueSlot.findMany({
        where: { isActive: true },
        include: {
          venue: { select: { id: true, code: true, name: true } },
          submission: {
            select: {
              id: true,
              code: true,
              organization: { select: { shortName: true } },
            },
          },
        },
        orderBy: { startAt: 'asc' },
      }),
    ]);

    return NextResponse.json({
      venues,
      slots: slots.map((s) => ({
        id: s.id,
        venueId: s.venueId,
        venueCode: s.venue.code,
        venueName: s.venue.name,
        slotType: s.slotType,
        startAt: s.startAt.toISOString(),
        endAt: s.endAt.toISOString(),
        title: s.title,
        reason: s.reason,
        submissionId: s.submission?.id ?? null,
        submissionCode: s.submission?.code ?? null,
        organizationShort: s.submission?.organization.shortName ?? 'DEKANAT',
      })),
    });
  } catch (err) {
    console.error('[GET /api/calendar]', err);
    return NextResponse.json({ error: 'Gagal memuat kalender gedung' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const startedAt = performance.now();
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = blockSlotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? SYSTEM_MESSAGES.REQUIRED_FIELD },
        { status: 400 },
      );
    }

    const startAt = parseWibDateTime(parsed.data.date, parsed.data.startTime);
    const endAt = parseWibDateTime(parsed.data.date, parsed.data.endTime);

    const venue = await prisma.venue.findUnique({ where: { id: parsed.data.venueId } });
    if (!venue) {
      return NextResponse.json({ error: 'Gedung / ruangan tidak ditemukan' }, { status: 404 });
    }

    const conflicting = await prisma.venueSlot.findFirst({
      where: {
        venueId: venue.id,
        isActive: true,
        startAt: { lt: endAt },
        endAt: { gt: startAt },
      },
    });
    if (conflicting) {
      metric('sipena.calendar.block', 1, { outcome: 'conflict' });
      return NextResponse.json(
        { error: `${SYSTEM_MESSAGES.SCHEDULE_CONFLICT} (${conflicting.title})` },
        { status: 409 },
      );
    }

    const slot = await prisma.venueSlot.create({
      data: {
        venueId: venue.id,
        slotType: 'BLOCK',
        startAt,
        endAt,
        title: parsed.data.title,
        reason: parsed.data.reason,
        isActive: true,
        createdById: auth.user.id,
      },
    });

    await prisma.activityLog.create({
      data: {
        actorId: auth.user.id,
        actorName: auth.user.name,
        actorRole: auth.user.role,
        action: 'VENUE_SLOT_BLOCKED',
        entity: 'venue_slots',
        entityCode: venue.code,
        description: `Memblokir ${venue.name} untuk agenda "${parsed.data.title}".`,
        ipAddress: getClientIp(request),
      },
    });

    metric('sipena.calendar.block', 1, { outcome: 'success' });
    return NextResponse.json({ slot }, { status: 201 });
  } catch (err) {
    if (isSlotOverlapError(err)) {
      metric('sipena.calendar.block', 1, { outcome: 'conflict' });
      return NextResponse.json({ error: SYSTEM_MESSAGES.SCHEDULE_CONFLICT }, { status: 409 });
    }
    metric('sipena.calendar.block', 1, { outcome: 'error' });
    console.error('[POST /api/calendar]', err);
    return NextResponse.json({ error: 'Gagal memblokir jadwal gedung' }, { status: 500 });
  } finally {
    metric('sipena.calendar.block_duration_ms', performance.now() - startedAt);
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id')?.trim() ?? '';
    if (!id) {
      return NextResponse.json({ error: 'ID slot wajib disertakan' }, { status: 400 });
    }

    const slot = await prisma.venueSlot.findUnique({
      where: { id },
      include: { venue: { select: { code: true, name: true } } },
    });

    if (!slot) {
      return NextResponse.json({ error: 'Slot jadwal tidak ditemukan' }, { status: 404 });
    }
    if (slot.slotType !== 'BLOCK') {
      return NextResponse.json(
        { error: 'Hanya slot blokir Dekanat (BLOCK) yang dapat dibuka dari kalender' },
        { status: 400 },
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.venueSlot.update({
        where: { id: slot.id },
        data: { isActive: false, slotType: 'RELEASED' },
      });

      await tx.activityLog.create({
        data: {
          actorId: auth.user.id,
          actorName: auth.user.name,
          actorRole: auth.user.role,
          action: 'VENUE_SLOT_UNBLOCKED',
          entity: 'venue_slots',
          entityCode: slot.venue.code,
          description: `Membuka blokir ${slot.venue.name} (${slot.title}).`,
          ipAddress: getClientIp(request),
        },
      });
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/calendar]', err);
    return NextResponse.json({ error: 'Gagal membuka blokir jadwal gedung' }, { status: 500 });
  }
}
