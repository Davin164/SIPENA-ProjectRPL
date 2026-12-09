'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Bell,
  Building2,
  CalendarDays,
  CalendarRange,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  FileCheck2,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Globe,
  History,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldAlert,
  Stamp,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/components/providers/auth-provider';
import { StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ROLE_LABELS, SYSTEM_MESSAGES, type UserRole } from '@/lib/status';
import { cn } from '@/lib/utils';
import type { NotificationItem, SubmissionItem } from '@/types/sipena';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface NavGroup {
  section: string;
  items: NavItem[];
}

interface LiveCounts {
  submissions: number;
  reviewQueue: number;
  lpjQueue: number;
  unreadNotifications: number;
}

function getNavForRole(role: UserRole, counts: LiveCounts): NavGroup[] {
  if (role === 'ORMAWA') {
    return [
      {
        section: 'Menu Utama',
        items: [
          { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
          {
            label: 'Pengajuan Saya',
            href: '/pengajuan',
            icon: FileText,
            badge: counts.submissions > 0 ? counts.submissions : undefined,
          },
          { label: 'Ajukan Event Baru', href: '/pengajuan/baru', icon: FilePlus2 },
          { label: 'Kalender Gedung', href: '/kalender', icon: CalendarDays },
        ],
      },
      {
        section: 'Akun & Info',
        items: [
          {
            label: 'Notifikasi',
            href: '/notifikasi',
            icon: Bell,
            badge: counts.unreadNotifications > 0 ? counts.unreadNotifications : undefined,
          },
          { label: 'Profil & Akun', href: '/profil', icon: UserCircle2 },
        ],
      },
    ];
  }

  if (role === 'PEMBINA' || role === 'BEM') {
    return [
      {
        section: 'Telaah & Jadwal',
        items: [
          { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
          {
            label: 'Antrean Telaah',
            href: '/telaah',
            icon: ClipboardCheck,
            badge: counts.reviewQueue > 0 ? counts.reviewQueue : undefined,
          },
          { label: 'Kalender Gedung', href: '/kalender', icon: CalendarDays },
        ],
      },
      {
        section: 'Akun & Stempel QR',
        items: [
          {
            label: 'Notifikasi',
            href: '/notifikasi',
            icon: Bell,
            badge: counts.unreadNotifications > 0 ? counts.unreadNotifications : undefined,
          },
          { label: 'Profil & Stempel QR', href: '/profil', icon: UserCircle2 },
        ],
      },
    ];
  }

  // DEKANAT (Superadmin Kampus)
  return [
    {
      section: 'Otorisasi & Monitor',
      items: [
        { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        {
          label: 'Antrean Pengesahan',
          href: '/telaah',
          icon: Stamp,
          badge: counts.reviewQueue > 0 ? counts.reviewQueue : undefined,
        },
        { label: 'Semua Pengajuan', href: '/dekanat/pengajuan', icon: FolderKanban },
        {
          label: 'Verifikasi LPJ / SPJ',
          href: '/dekanat/lpj',
          icon: FileSpreadsheet,
          badge: counts.lpjQueue > 0 ? counts.lpjQueue : undefined,
        },
        { label: 'Kalender & Blokir', href: '/kalender', icon: CalendarDays },
        { label: 'Laporan & Rekap', href: '/dekanat/laporan', icon: BarChart3 },
      ],
    },
    {
      section: 'Master & Tata Kelola',
      items: [
        { label: 'Organisasi / UKM', href: '/dekanat/master/organisasi', icon: Users },
        { label: 'Pengguna & Peran', href: '/dekanat/master/pengguna', icon: UserCircle2 },
        { label: 'Gedung & Ruangan', href: '/dekanat/master/gedung', icon: Building2 },
        { label: 'Periode Pengajuan', href: '/dekanat/periode', icon: CalendarRange },
        { label: 'Log Aktivitas & TTD', href: '/dekanat/log-aktivitas', icon: History },
        { label: 'Pengaturan Sistem', href: '/dekanat/pengaturan', icon: Settings },
      ],
    },
    {
      section: 'Akun',
      items: [
        {
          label: 'Notifikasi',
          href: '/notifikasi',
          icon: Bell,
          badge: counts.unreadNotifications > 0 ? counts.unreadNotifications : undefined,
        },
        { label: 'Profil & Stempel QR', href: '/profil', icon: UserCircle2 },
      ],
    },
  ];
}

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  pengajuan: 'Pengajuan',
  baru: 'Ajukan Event Baru',
  edit: 'Perbaiki & Revisi',
  lpj: 'LPJ / SPJ',
  telaah: 'Telaah Proposal',
  kalender: 'Kalender Gedung',
  dekanat: 'Dekanat',
  laporan: 'Laporan & Rekap',
  master: 'Master Data',
  organisasi: 'Organisasi / UKM',
  pengguna: 'Pengguna',
  gedung: 'Gedung & Ruangan',
  periode: 'Periode Pengajuan',
  'log-aktivitas': 'Log Aktivitas & TTD',
  pengaturan: 'Pengaturan',
  notifikasi: 'Notifikasi',
  profil: 'Profil & Stempel QR',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, isLoading, isAuthenticated, signOut } = useAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);

  // Redirect unauthenticated visitors immediately to /login
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;

    Promise.all([
      fetch('/api/notifications', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch('/api/submissions', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([notifData, subData]) => {
      if (!active) return;
      if (Array.isArray(notifData?.notifications)) {
        setNotifications(notifData.notifications);
      }
      if (Array.isArray(subData?.submissions)) {
        setSubmissions(subData.submissions);
      }
    });

    return () => {
      active = false;
    };
  }, [isAuthenticated, pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );

  const liveCounts = useMemo<LiveCounts>(() => {
    const targetReviewStatus =
      role === 'PEMBINA'
        ? 'REVIEW_PEMBINA'
        : role === 'BEM'
          ? 'REVIEW_BEM'
          : role === 'DEKANAT'
            ? 'REVIEW_DEKANAT'
            : null;
    return {
      submissions: submissions.length,
      reviewQueue: targetReviewStatus
        ? submissions.filter((s) => s.status === targetReviewStatus).length
        : 0,
      lpjQueue: submissions.filter((s) => s.status === 'MENUNGGU_VERIFIKASI_LPJ_SPJ').length,
      unreadNotifications: unreadCount,
    };
  }, [submissions, role, unreadCount]);

  const navGroups = useMemo(
    () => (role ? getNavForRole(role, liveCounts) : []),
    [role, liveCounts],
  );

  const breadcrumbs = useMemo(() => {
    const segs = pathname.split('/').filter(Boolean);
    return segs.map((seg, idx) => ({
      label: SEGMENT_LABELS[seg] ?? seg.toUpperCase(),
      href: '/' + segs.slice(0, idx + 1).join('/'),
      isLast: idx === segs.length - 1,
    }));
  }, [pathname]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return submissions.slice(0, 6);
    return submissions
      .filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.organizationShort.toLowerCase().includes(q) ||
          s.venueName.toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [searchQuery, submissions]);

  if (isLoading || !isAuthenticated || !user || !role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-[#1E3A8A]" />
          <p className="text-sm font-semibold">Memverifikasi sesi SiPENA...</p>
        </div>
      </div>
    );
  }

  const isForbiddenRoute =
    (pathname.startsWith('/dekanat') && role !== 'DEKANAT') ||
    (pathname.startsWith('/telaah') && role === 'ORMAWA') ||
    (pathname === '/pengajuan/baru' && role !== 'ORMAWA');

  const renderSidebarNav = (isMobile = false) => (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-4">
        <Link
          href="/dashboard"
          className="flex min-w-0 items-center gap-2.5"
          onClick={() => isMobile && setMobileOpen(false)}
        >
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#1E3A8A] text-white shadow-sm">
            <FileCheck2 className="h-5 w-5" />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#F59E0B]" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 leading-tight">
              <p className="truncate text-base font-extrabold tracking-tight text-[#1E3A8A]">
                SiPENA
              </p>
              <p className="truncate text-[11px] font-medium text-slate-500">Fasilkom Unsri</p>
            </div>
          )}
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:inline-flex"
            title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {/* Role Context Chip */}
      {(!collapsed || isMobile) && (
        <div className="border-b border-slate-100 px-4 py-3">
          <div className="rounded-[10px] border border-slate-200 bg-slate-50/80 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span
                className={cn(
                  'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold',
                  ROLE_LABELS[role].badgeClass,
                )}
              >
                {ROLE_LABELS[role].name}
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-500" title="Sesi Aktif" />
            </div>
            <p className="mt-1.5 truncate text-xs font-bold text-slate-900">{user.name}</p>
            <p className="truncate text-[11px] text-slate-500">
              {user.organizationShort ? `${user.organizationShort} · ` : ''}
              {user.positionTitle}
            </p>
          </div>
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {navGroups.map((group) => (
          <div key={group.section}>
            {(!collapsed || isMobile) && (
              <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {group.section}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href !== '/dashboard' &&
                    item.href !== '/pengajuan' &&
                    pathname.startsWith(item.href + '/'));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => isMobile && setMobileOpen(false)}
                    title={collapsed && !isMobile ? item.label : undefined}
                    className={cn(
                      'group flex items-center justify-between gap-2.5 rounded-[10px] px-2.5 py-2 text-sm font-semibold transition-colors',
                      active
                        ? 'bg-[#1E3A8A] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                      collapsed && !isMobile && 'justify-center px-2',
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          active ? 'text-[#F59E0B]' : 'text-slate-400 group-hover:text-slate-700',
                        )}
                      />
                      {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                    </div>
                    {(!collapsed || isMobile) && item.badge !== undefined && (
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[11px] font-bold',
                          active ? 'bg-white/20 text-white' : 'bg-blue-50 text-[#1E3A8A]',
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Portal Shortcut */}
      <div className="border-t border-slate-200 p-3">
        <Link
          href="/"
          className={cn(
            'flex items-center gap-2 rounded-[10px] px-2.5 py-2 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#1E3A8A]',
            collapsed && !isMobile && 'justify-center',
          )}
          title="Ke Portal Publik"
        >
          <Globe className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Lihat Portal Publik</span>}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 border-r border-slate-200 bg-white transition-all duration-200 lg:block',
          collapsed ? 'w-[72px]' : 'w-[264px]',
        )}
      >
        {renderSidebarNav(false)}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-[276px] bg-white shadow-2xl">
            {renderSidebarNav(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            {/* Left: Mobile menu + Breadcrumb */}
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
                aria-label="Buka menu samping"
              >
                <Menu className="h-5 w-5" />
              </button>

              <nav className="hidden items-center gap-1 text-xs font-semibold text-slate-500 sm:flex">
                <Link href="/dashboard" className="hover:text-[#1E3A8A]">
                  SiPENA
                </Link>
                {breadcrumbs.map((bc) => (
                  <span key={bc.href} className="flex items-center gap-1">
                    <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
                    {bc.isLast ? (
                      <span className="truncate font-bold text-slate-900">{bc.label}</span>
                    ) : (
                      <Link href={bc.href} className="truncate hover:text-[#1E3A8A]">
                        {bc.label}
                      </Link>
                    )}
                  </span>
                ))}
              </nav>
            </div>

            {/* Right: Search + Bell + Profile */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex h-9 items-center gap-2 rounded-[8px] border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-500 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-800"
              >
                <Search className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Cari pengajuan...</span>
                <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-400 xl:inline">
                  Ctrl K
                </kbd>
              </button>

              {/* Bell Notification Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    setUserMenuOpen(false);
                  }}
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#1E3A8A]"
                  aria-label="Notifikasi"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-[12px] border border-slate-200 bg-white shadow-xl sm:w-96">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <p className="text-sm font-bold text-slate-900">
                        Notifikasi ({unreadCount} baru)
                      </p>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch('/api/notifications', {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ all: true }),
                            });
                            if (res.ok) {
                              setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
                              toast.success('Semua notifikasi ditandai sudah dibaca');
                            }
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline"
                        >
                          <CheckCheck className="h-3.5 w-3.5" />
                          Tandai semua
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-6 text-center text-xs text-slate-500">
                          Belum ada notifikasi.
                        </p>
                      ) : (
                        notifications.slice(0, 8).map((n) => (
                          <Link
                            key={n.id}
                            href={n.href}
                            onClick={() => setNotifOpen(false)}
                            className={cn(
                              'block px-4 py-3 transition-colors hover:bg-slate-50',
                              !n.isRead && 'bg-blue-50/40',
                            )}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-bold text-slate-900">{n.title}</p>
                              {!n.isRead && (
                                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#1E3A8A]" />
                              )}
                            </div>
                            <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                              {n.message}
                            </p>
                            <p className="mt-1 text-[10px] font-medium text-slate-400">{n.time}</p>
                          </Link>
                        ))
                      )}
                    </div>
                    <div className="border-t border-slate-100 p-2.5 text-center">
                      <Link
                        href="/notifikasi"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs font-bold text-[#1E3A8A] hover:underline"
                      >
                        Lihat Semua Notifikasi →
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* User Menu Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen((o) => !o);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-[9px] border border-slate-200 bg-white px-2 py-1.5 text-left hover:bg-slate-50"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1E3A8A] text-xs font-bold text-white">
                    {user.name
                      .split(' ')
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join('')}
                  </div>
                  <div className="hidden max-w-[140px] leading-tight xl:block">
                    <p className="truncate text-xs font-bold text-slate-900">{user.name}</p>
                    <p className="truncate text-[10px] text-slate-500">
                      {ROLE_LABELS[role].short}
                    </p>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-[12px] border border-slate-200 bg-white p-2 shadow-xl">
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-xs font-bold text-slate-900">{user.name}</p>
                      <p className="truncate text-[11px] text-slate-500">{user.email}</p>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      <Link
                        href="/profil"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <UserCircle2 className="h-4 w-4 text-slate-400" />
                        Profil &amp; Stempel QR
                      </Link>
                      <Link
                        href="/"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Globe className="h-4 w-4 text-slate-400" />
                        Portal Publik
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          setUserMenuOpen(false);
                          await signOut();
                          toast.success('Anda telah keluar dari sesi SiPENA');
                          router.replace('/login');
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Keluar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Body (with strict RBAC guard) */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {isForbiddenRoute ? (
            <div className="mx-auto max-w-lg py-16 text-center">
              <div className="rounded-[14px] border border-red-200 bg-white p-8 shadow-sm">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <h1 className="mt-4 text-lg font-extrabold text-slate-900">
                  403 — Akses Halaman Ditolak
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                  {SYSTEM_MESSAGES.FORBIDDEN}. Peran Anda saat ini adalah{' '}
                  <strong>{ROLE_LABELS[role].name}</strong>.
                </p>
                <div className="mt-6 flex justify-center">
                  <Button variant="primary" asChild>
                    <Link href="/dashboard">Kembali ke Dashboard</Link>
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Quick Search Dialog (Ctrl/Cmd+K) */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="max-w-lg p-0">
          <DialogHeader className="border-b border-slate-100 px-5 py-4">
            <DialogTitle className="text-base">Pencarian Cepat SiPENA</DialogTitle>
            <DialogDescription>
              Cari berdasarkan judul kegiatan, nomor berkas, organisasi, atau nama gedung.
            </DialogDescription>
          </DialogHeader>
          <div className="p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ketik judul, kode EVT, organisasi, atau gedung..."
                className="pl-9"
              />
            </div>

            <div className="mt-4 max-h-72 space-y-1.5 overflow-y-auto">
              {searchResults.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    const target =
                      role === 'ORMAWA' ? `/pengajuan/${sub.id}` : `/telaah/${sub.id}`;
                    router.push(target);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-[10px] border border-transparent px-3 py-2.5 text-left transition-colors hover:border-slate-200 hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#1E3A8A]">{sub.code}</span>
                      <Badge variant="outline" className="text-[10px]">
                        {sub.organizationShort}
                      </Badge>
                    </div>
                    <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">
                      {sub.title}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {sub.eventDateLabel} · {sub.venueName}
                    </p>
                  </div>
                  <StatusBadge status={sub.status} compact className="shrink-0" />
                </button>
              ))}
              {searchResults.length === 0 && (
                <p className="py-8 text-center text-sm text-slate-500">
                  {searchQuery.trim()
                    ? `Tidak ada pengajuan yang cocok dengan "${searchQuery}".`
                    : 'Belum ada data pengajuan.'}
                </p>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
