import { NextResponse } from 'next/server';
import { getClientIp, requireApiAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { updateSettingsSchema } from '@/lib/validators';

export async function GET() {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const settings = await prisma.systemSetting.upsert({
      where: { id: 'default' },
      update: {},
      create: { id: 'default' },
    });
    return NextResponse.json({ settings });
  } catch (err) {
    console.error('[GET /api/admin/settings]', err);
    return NextResponse.json({ error: 'Gagal memuat pengaturan sistem' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? SYSTEM_MESSAGES.REQUIRED_FIELD },
        { status: 400 },
      );
    }

    const settings = await prisma.systemSetting.upsert({
      where: { id: 'default' },
      update: parsed.data,
      create: { id: 'default', ...parsed.data },
    });

    await prisma.activityLog.create({
      data: {
        actorId: auth.user.id,
        actorName: auth.user.name,
        actorRole: auth.user.role,
        action: 'SYSTEM_SETTINGS_UPDATED',
        entity: 'system_settings',
        entityCode: 'default',
        description: `Memperbarui kebijakan sistem (revisi ${parsed.data.revisionDeadlineDays}h, LPJ ${parsed.data.lpjDeadlineDays}h, PDF maks ${parsed.data.maxPdfSizeMb} MB).`,
        ipAddress: getClientIp(request),
      },
    });

    return NextResponse.json({ settings });
  } catch (err) {
    console.error('[PATCH /api/admin/settings]', err);
    return NextResponse.json({ error: 'Gagal menyimpan pengaturan sistem' }, { status: 500 });
  }
}
