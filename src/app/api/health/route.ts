import { NextResponse } from 'next/server';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';
import { isSupabaseServerConfigured } from '@/lib/supabase/server';

export async function GET() {
  const dbConfigured = isDatabaseConfigured();
  const supabaseConfigured = isSupabaseServerConfigured();
  let dbReachable = false;

  if (dbConfigured) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbReachable = true;
    } catch {
      dbReachable = false;
    }
  }

  return NextResponse.json({
    ok: true,
    databaseConfigured: dbConfigured,
    supabaseConfigured,
    dbReachable,
    timestamp: new Date().toISOString(),
  });
}
