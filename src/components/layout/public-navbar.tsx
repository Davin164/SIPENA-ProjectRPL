'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, FileCheck2, LayoutDashboard, Menu, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/#alur', label: 'Alur Pengajuan' },
  { href: '/#fitur', label: 'Fitur Utama' },
  { href: '/agenda', label: 'Agenda Kampus' },
  { href: '/verifikasi', label: 'Verifikasi QR' },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#1E3A8A] text-white shadow-sm">
            <FileCheck2 className="h-5 w-5" />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#F59E0B]" />
          </div>
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-[#1E3A8A]">
              SiPENA
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Fasilkom · Universitas Sriwijaya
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
                  'rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors',
                  active
                    ? 'bg-blue-50 text-[#1E3A8A]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard">
              <LayoutDashboard className="h-4 w-4 text-[#1E3A8A]" />
              Pratinjau UI
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/login">Masuk</Link>
          </Button>
          <Button variant="primary" size="sm" asChild>
            <Link href="/register">Daftar ORMAWA</Link>
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 md:hidden"
          aria-label="Buka menu navigasi"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                {item.href === '/agenda' && <CalendarDays className="h-4 w-4 text-[#1E3A8A]" />}
                {item.href === '/verifikasi' && <ShieldCheck className="h-4 w-4 text-[#1E3A8A]" />}
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
            <Button variant="outline" asChild onClick={() => setMobileOpen(false)}>
              <Link href="/login">Masuk</Link>
            </Button>
            <Button variant="primary" asChild onClick={() => setMobileOpen(false)}>
              <Link href="/register">Daftar ORMAWA</Link>
            </Button>
            <Button
              variant="secondary"
              className="col-span-2"
              asChild
              onClick={() => setMobileOpen(false)}
            >
              <Link href="/dashboard">
                <LayoutDashboard className="h-4 w-4" />
                Masuk Pratinjau Dashboard (4 Peran)
              </Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
