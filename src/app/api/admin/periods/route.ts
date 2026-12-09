import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { createPeriodSchema } from '@/lib/validators';

export async function GET() {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const periods = await prisma.academicPeriod.findMany({
      include: { _count: { select: { submissions: true } } },
      orderBy: { startDate: 'desc' },
    });
    return NextResponse.json({ periods });
  } catch (err) {
    console.error('[GET /api/admin/periods]', err);
    return NextResponse.json({ error: 'Gagal memuat periode pengajuan' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = createPeriodSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? SYSTEM_MESSAGES.REQUIRED_FIELD },
        { status: 400 },
      );
    }

    const period = await prisma.$transaction(async (tx) => {
      if (parsed.data.isActive) {
        await tx.academicPeriod.updateMany({ data: { isActive: false } });
      }
      return tx.academicPeriod.create({
        data: {
          name: parsed.data.name,
          startDate: new Date(`${parsed.data.startDate}T00:00:00+07:00`),
          endDate: new Date(`${parsed.data.endDate}T23:59:59+07:00`),
          revisionDeadlineDays: parsed.data.revisionDeadlineDays,
          lpjDeadlineDays: parsed.data.lpjDeadlineDays,
          isActive: parsed.data.isActive,
        },
      });
    });

    return NextResponse.json({ period }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/admin/periods]', err);
    return NextResponse.json({ error: 'Nama periode sudah ada' }, { status: 409 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const id = String(body?.id ?? '').trim();
    if (!id) {
      return NextResponse.json({ error: 'ID periode wajib diisi' }, { status: 400 });
    }
    const nextActive = typeof body?.isActive === 'boolean' ? body.isActive : true;
    const period = await prisma.$transaction(async (tx) => {
      if (nextActive) {
        await tx.academicPeriod.updateMany({ data: { isActive: false } });
      }
      return tx.academicPeriod.update({ where: { id }, data: { isActive: nextActive } });
    });
    return NextResponse.json({ period });
  } catch (err) {
    console.error('[PATCH /api/admin/periods]', err);
    return NextResponse.json({ error: 'Gagal mengaktifkan periode' }, { status: 500 });
  }
}
