import { metric } from '@vercel/functions';
import { NextResponse } from 'next/server';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';
import { createSupabaseServerClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { loginSchema } from '@/lib/validators';

export async function POST(request: Request) {
  const startedAt = performance.now();

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? SYSTEM_MESSAGES.REQUIRED_FIELD },
        { status: 400 },
      );
    }

    if (!isSupabaseServerConfigured() || !isDatabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            'Koneksi Supabase belum dikonfigurasi. Lengkapi .env.local atau Environment Variables Vercel.',
          code: 'BACKEND_NOT_CONFIGURED',
        },
        { status: 503 },
      );
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email.toLowerCase(),
      password: parsed.data.password,
    });

    if (error || !data.user) {
      metric('sipena.auth.login', 1, { outcome: 'invalid_credentials' });
      const msg = error?.message?.toLowerCase().includes('email not confirmed')
        ? SYSTEM_MESSAGES.EMAIL_NOT_VERIFIED
        : SYSTEM_MESSAGES.INVALID_CREDENTIALS;
      return NextResponse.json({ error: msg }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: data.user.id },
      include: { organization: { select: { id: true, name: true, shortName: true } } },
    });

    if (!dbUser || !dbUser.isActive) {
      await supabase.auth.signOut();
      metric('sipena.auth.login', 1, { outcome: 'inactive_account' });
      return NextResponse.json({ error: SYSTEM_MESSAGES.ACCOUNT_INACTIVE }, { status: 403 });
    }

    metric('sipena.auth.login', 1, { outcome: 'success', role: dbUser.role });

    return NextResponse.json({
      user: {
        id: dbUser.id,
        email: dbUser.email,
        name: dbUser.name,
        role: dbUser.role,
        organizationId: dbUser.organizationId,
        organizationName: dbUser.organization?.name ?? null,
        organizationShort: dbUser.organization?.shortName ?? null,
        positionTitle: dbUser.positionTitle,
        phone: dbUser.phone,
        signerCode: dbUser.signerCode,
        qrColor: dbUser.qrColor,
        showEmblem: dbUser.showEmblem,
        hasSignatureSpecimen: dbUser.hasSignatureSpecimen,
        isActive: dbUser.isActive,
      },
    });
  } catch (err) {
    metric('sipena.auth.login', 1, { outcome: 'error' });
    console.error('[POST /api/auth/login]', err);
    return NextResponse.json({ error: 'Gagal memproses login' }, { status: 500 });
  } finally {
    metric('sipena.auth.login.duration_ms', performance.now() - startedAt);
  }
}
