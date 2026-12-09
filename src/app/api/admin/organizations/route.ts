import { NextResponse } from 'next/server';
import { getClientIp, requireApiAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { createOrganizationSchema } from '@/lib/validators';

export async function GET() {
  const auth = await requireApiAuth(['DEKANAT', 'PEMBINA', 'BEM']);
  if (!auth.ok) return auth.response;

  try {
    const [orgs, pembinas] = await Promise.all([
      prisma.organization.findMany({
        include: {
          pembina: { select: { id: true, name: true } },
          _count: { select: { submissions: true, members: true } },
        },
        orderBy: { shortName: 'asc' },
      }),
      prisma.user.findMany({
        where: { role: 'PEMBINA', isActive: true },
        select: { id: true, name: true, email: true },
        orderBy: { name: 'asc' },
      }),
    ]);

    return NextResponse.json({
      organizations: orgs.map((o) => ({
        id: o.id,
        name: o.name,
        shortName: o.shortName,
        email: o.email,
        pembinaId: o.pembinaId,
        pembina: o.pembina?.name ?? 'Belum ditugaskan',
        submissionsCount: o._count.submissions,
        membersCount: o._count.members,
        status: o.status,
      })),
      pembinas,
    });
  } catch (err) {
    console.error('[GET /api/admin/organizations]', err);
    return NextResponse.json({ error: 'Gagal memuat data organisasi' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = createOrganizationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? SYSTEM_MESSAGES.REQUIRED_FIELD },
        { status: 400 },
      );
    }

    const created = await prisma.organization.create({
      data: {
        name: parsed.data.name,
        shortName: parsed.data.shortName.toUpperCase(),
        email: parsed.data.email.toLowerCase(),
        pembinaId: parsed.data.pembinaId ?? null,
        status: 'ACTIVE',
      },
      include: { pembina: { select: { name: true } } },
    });

    await prisma.activityLog.create({
      data: {
        actorId: auth.user.id,
        actorName: auth.user.name,
        actorRole: auth.user.role,
        action: 'ORGANIZATION_CREATED',
        entity: 'organizations',
        entityCode: created.shortName,
        description: `Menambahkan organisasi baru ${created.name}.`,
        ipAddress: getClientIp(request),
      },
    });

    return NextResponse.json({ organization: created }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/admin/organizations]', err);
    return NextResponse.json({ error: 'Singkatan atau email organisasi sudah digunakan' }, { status: 409 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const id = String(body?.id ?? '');
    if (!id) return NextResponse.json({ error: 'ID organisasi wajib diisi' }, { status: 400 });

    const data: Record<string, unknown> = {};
    if (body.pembinaId !== undefined) data.pembinaId = body.pembinaId || null;
    if (body.status && ['ACTIVE', 'PENDING', 'INACTIVE'].includes(body.status)) {
      data.status = body.status;
    }

    const updated = await prisma.organization.update({ where: { id }, data });
    return NextResponse.json({ organization: updated });
  } catch (err) {
    console.error('[PATCH /api/admin/organizations]', err);
    return NextResponse.json({ error: 'Gagal memperbarui organisasi' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id') ?? '';
    const count = await prisma.eventSubmission.count({ where: { organizationId: id } });
    if (count > 0) {
      return NextResponse.json({ error: SYSTEM_MESSAGES.MASTER_IN_USE }, { status: 409 });
    }
    await prisma.organization.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/admin/organizations]', err);
    return NextResponse.json({ error: SYSTEM_MESSAGES.MASTER_IN_USE }, { status: 409 });
  }
}
