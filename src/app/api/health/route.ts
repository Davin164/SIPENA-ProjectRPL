import { NextResponse } from 'next/server';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';

export async function GET() {
  let dbReachable = false;

  if (isDatabaseConfigured()) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbReachable = true;
    } catch {
      dbReachable = false;
    }
  }

  return NextResponse.json({
    ok: true,
    status: dbReachable ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
  });
}
