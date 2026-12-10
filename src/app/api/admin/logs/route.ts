import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth';
import { formatDateTimeWib } from '@/lib/formatters';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const logs = await prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({
      logs: logs.map((l) => ({
        id: l.id,
        time: formatDateTimeWib(l.createdAt),
        actor: l.actorName,
        role: l.actorRole,
        action: l.action,
        entity: l.entity,
        code: l.entityCode,
        description: l.description,
        ip: l.ipAddress ?? '-',
        hash: l.sha256 ?? undefined,
      })),
    });
  } catch (err) {
    console.error('[GET /api/admin/logs]', err);
    return NextResponse.json({ error: 'Gagal memuat log aktivitas' }, { status: 500 });
  }
}
