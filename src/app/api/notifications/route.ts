import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth';
import { formatDateTimeWib } from '@/lib/formatters';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const auth = await requireApiAuth(['ORMAWA', 'PEMBINA', 'BEM', 'DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const rows = await prisma.notification.findMany({
      where: { userId: auth.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({
      notifications: rows.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        href: n.href,
        kind: n.kind,
        isRead: n.isRead,
        time: formatDateTimeWib(n.createdAt),
      })),
    });
  } catch (err) {
    console.error('[GET /api/notifications]', err);
    return NextResponse.json({ error: 'Gagal memuat notifikasi' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['ORMAWA', 'PEMBINA', 'BEM', 'DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    if (body?.all === true) {
      await prisma.notification.updateMany({
        where: { userId: auth.user.id, isRead: false },
        data: { isRead: true },
      });
    } else if (typeof body?.id === 'string') {
      await prisma.notification.updateMany({
        where: { id: body.id, userId: auth.user.id },
        data: { isRead: true },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[PATCH /api/notifications]', err);
    return NextResponse.json({ error: 'Gagal memperbarui notifikasi' }, { status: 500 });
  }
}
