import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/prisma';
import { isSupabaseServerConfigured } from '@/lib/supabase/server';

export async function GET() {
  const configured = isDatabaseConfigured() && isSupabaseServerConfigured();
  if (!configured) {
    return NextResponse.json({
      configured: false,
      user: null,
    });
  }

  const user = await getCurrentUser();
  return NextResponse.json({
    configured: true,
    user,
  });
}
