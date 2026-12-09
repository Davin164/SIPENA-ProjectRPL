import { NextResponse } from 'next/server';
import { prisma, isDatabaseConfigured } from '@/lib/prisma';
import { createSupabaseServerClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { SYSTEM_MESSAGES, type UserRole } from '@/lib/status';

export interface AuthUserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  organizationId: string | null;
  organizationName: string | null;
  organizationShort: string | null;
  positionTitle: string;
  phone: string;
  signerCode: string | null;
  qrColor: string;
  showEmblem: boolean;
  hasSignatureSpecimen: boolean;
  isActive: boolean;
}

/**
 * Authoritative server-side user lookup.
 * Always verifies JWT via supabase.auth.getUser() and resolves role from PostgreSQL `users` table
 * (never trusts user-editable user_metadata).
 */
export async function getCurrentUser(): Promise<AuthUserProfile | null> {
  if (!isSupabaseServerConfigured() || !isDatabaseConfigured()) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user: authUser },
      error,
    } = await supabase.auth.getUser();

    if (error || !authUser) {
      return null;
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: authUser.id },
      include: {
        organization: {
          select: { id: true, name: true, shortName: true },
        },
      },
    });

    if (!dbUser || !dbUser.isActive) {
      return null;
    }

    return {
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
    };
  } catch {
    return null;
  }
}

export async function requireApiAuth(allowedRoles?: UserRole[]): Promise<
  | { ok: true; user: AuthUserProfile }
  | { ok: false; response: NextResponse }
> {
  if (!isDatabaseConfigured() || !isSupabaseServerConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            'Backend Supabase & PostgreSQL belum dikonfigurasi pada environment variables (.env.local / Vercel).',
          code: 'BACKEND_NOT_CONFIGURED',
        },
        { status: 503 },
      ),
    };
  }

  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Sesi tidak valid atau telah berakhir. Silakan masuk kembali.' },
        { status: 401 },
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      ok: false,
      response: NextResponse.json({ error: SYSTEM_MESSAGES.FORBIDDEN }, { status: 403 }),
    };
  }

  return { ok: true, user };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() ?? 'unknown';
  return request.headers.get('x-real-ip') ?? 'unknown';
}
