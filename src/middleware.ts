import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/pengajuan',
  '/telaah',
  '/kalender',
  '/notifikasi',
  '/profil',
  '/dekanat',
];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
  const databaseUrl = process.env.DATABASE_URL ?? '';

  // Enforce SSR auth middleware once both Supabase API keys AND Postgres DATABASE_URL are configured
  const configured =
    supabaseUrl.startsWith('https://') &&
    !supabaseUrl.includes('your-project') &&
    supabaseAnonKey.length > 20 &&
    !supabaseAnonKey.includes('your-supabase') &&
    databaseUrl.startsWith('postgres') &&
    !databaseUrl.includes('placeholder') &&
    !databaseUrl.includes('[YOUR-DB-PASSWORD]');

  if (!configured) {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isProtectedPath(pathname)) {
    if (!user) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Fast edge RBAC using admin-managed app_metadata.role (NEVER user_metadata).
    // All API Route Handlers also perform authoritative PostgreSQL users.role verification.
    const role = (user.app_metadata?.role as string | undefined) ?? '';

    if (pathname.startsWith('/dekanat') && role && role !== 'DEKANAT') {
      const deniedUrl = new URL('/dashboard', request.url);
      deniedUrl.searchParams.set('denied', 'dekanat');
      return NextResponse.redirect(deniedUrl);
    }

    if (pathname.startsWith('/telaah') && role === 'ORMAWA') {
      const deniedUrl = new URL('/dashboard', request.url);
      deniedUrl.searchParams.set('denied', 'telaah');
      return NextResponse.redirect(deniedUrl);
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|posters/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
