'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileCheck2, LayoutDashboard, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Beranda' },
  { href: '/agenda', label: 'Agenda Event' },
  { href: '/poster', label: 'Poster Event' },
  { href: '/verifikasi', label: 'Verifikasi Dokumen' },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A8A] text-white">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-[15px] font-extrabold tracking-tight text-slate-900">
              SiPENA
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Fasilkom Universitas Sriwijaya
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-slate-100 font-semibold text-[#1E3A8A]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Action */}
        <div className="hidden items-center gap-2 md:flex">
          {isAuthenticated ? (
            <Button variant="primary" size="sm" asChild>
              <Link href="/dashboard">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
            </Button>
          ) : (
            <Button variant="primary" size="sm" asChild>
              <Link href="/login">Masuk</Link>
            </Button>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 md:hidden"
          aria-label="Menu navigasi"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-3 border-t border-slate-100 pt-3">
            {isAuthenticated ? (
              <Button
                variant="primary"
                size="sm"
                className="w-full"
                asChild
                onClick={() => setMobileOpen(false)}
              >
                <Link href="/dashboard">
                  <LayoutDashboard className="h-4 w-4" />
                  Buka Dashboard
                </Link>
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                className="w-full"
                asChild
                onClick={() => setMobileOpen(false)}
              >
                <Link href="/login">Masuk Portal Pengurus</Link>
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
