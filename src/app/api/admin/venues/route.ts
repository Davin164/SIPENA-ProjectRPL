import { NextResponse } from 'next/server';
import { getClientIp, requireApiAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { createVenueSchema } from '@/lib/validators';

export async function GET() {
  const auth = await requireApiAuth(['ORMAWA', 'PEMBINA', 'BEM', 'DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const venues = await prisma.venue.findMany({
      include: {
        _count: {
          select: {
            slots: { where: { isActive: true } },
            submissions: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json({
      venues: venues.map((v) => ({
        id: v.id,
        code: v.code,
        name: v.name,
        building: v.building,
        campusArea: v.campusArea,
        capacity: v.capacity,
        isActive: v.isActive,
        activeBookingsCount: v._count.slots,
        submissionsCount: v._count.submissions,
      })),
    });
  } catch (err) {
    console.error('[GET /api/admin/venues]', err);
    return NextResponse.json({ error: 'Gagal memuat data gedung' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = createVenueSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? SYSTEM_MESSAGES.REQUIRED_FIELD },
        { status: 400 },
      );
    }

    const created = await prisma.venue.create({
      data: {
        code: parsed.data.code.toUpperCase(),
        name: parsed.data.name,
        building: parsed.data.building,
        campusArea: parsed.data.campusArea,
        capacity: parsed.data.capacity,
        isActive: true,
      },
    });

    await prisma.activityLog.create({
      data: {
        actorId: auth.user.id,
        actorName: auth.user.name,
        actorRole: auth.user.role,
        action: 'VENUE_CREATED',
        entity: 'venues',
        entityCode: created.code,
        description: `Menambahkan ruangan ${created.name} (kapasitas ${created.capacity} orang).`,
        ipAddress: getClientIp(request),
      },
    });

    return NextResponse.json({ venue: created }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/admin/venues]', err);
    return NextResponse.json({ error: 'Kode ruangan sudah digunakan' }, { status: 409 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const id = String(body?.id ?? '').trim();
    if (!id) {
      return NextResponse.json({ error: 'ID gedung wajib diisi' }, { status: 400 });
    }
    if (body.capacity !== undefined) {
      const cap = Number(body.capacity);
      if (!Number.isInteger(cap) || cap < 1 || cap > 5000) {
        return NextResponse.json({ error: 'Kapasitas harus antara 1 hingga 5000 orang' }, { status: 400 });
      }
    }
    const updated = await prisma.venue.update({
      where: { id },
      data: {
        isActive: typeof body.isActive === 'boolean' ? body.isActive : undefined,
        capacity: typeof body.capacity === 'number' ? body.capacity : undefined,
      },
    });
    return NextResponse.json({ venue: updated });
  } catch (err) {
    console.error('[PATCH /api/admin/venues]', err);
    return NextResponse.json({ error: 'Gagal memperbarui gedung' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id')?.trim() ?? '';
    if (!id) return NextResponse.json({ error: 'ID gedung wajib disertakan' }, { status: 400 });
    const [slotCount, subCount] = await Promise.all([
      prisma.venueSlot.count({ where: { venueId: id } }),
      prisma.eventSubmission.count({ where: { venueId: id } }),
    ]);
    if (slotCount > 0 || subCount > 0) {
      return NextResponse.json({ error: SYSTEM_MESSAGES.MASTER_IN_USE }, { status: 409 });
    }
    await prisma.venue.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/admin/venues]', err);
    return NextResponse.json({ error: SYSTEM_MESSAGES.MASTER_IN_USE }, { status: 409 });
  }
}
