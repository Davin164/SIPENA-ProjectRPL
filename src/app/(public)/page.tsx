'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Clock,
  MapPin,
  QrCode,
  Search,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, SelectField } from '@/components/ui/input';
import {
  PUBLIC_CAMPUS_EVENTS,
  SAMPLE_VENUES,
  type PublicCampusEvent,
  type PublicEventPhase,
} from '@/lib/sample-data';
import { cn } from '@/lib/utils';

const PHASE_META: Record<
  PublicEventPhase,
  { label: string; dotClass: string; badgeClass: string }
> = {
  ONGOING: {
    label: 'Sedang Berlangsung',
    dotClass: 'bg-emerald-600',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  UPCOMING: {
    label: 'Akan Datang',
    dotClass: 'bg-[#1E3A8A]',
    badgeClass: 'border-blue-200 bg-blue-50 text-[#1E3A8A]',
  },
  PAST: {
    label: 'Sudah Terlaksana',
    dotClass: 'bg-slate-400',
    badgeClass: 'border-slate-200 bg-slate-100 text-slate-600',
  },
};

export default function LandingPage() {
  const router = useRouter();
  const [phaseFilter, setPhaseFilter] = useState<'ALL' | PublicEventPhase>('ALL');
  const [orgFilter, setOrgFilter] = useState('ALL');
  const [areaFilter, setAreaFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<PublicCampusEvent | null>(null);
  const [verifyCode, setVerifyCode] = useState('');

  const ongoingEvents = useMemo(
    () => PUBLIC_CAMPUS_EVENTS.filter((e) => e.phase === 'ONGOING'),
    [],
  );
  const upcomingCount = useMemo(
    () => PUBLIC_CAMPUS_EVENTS.filter((e) => e.phase === 'UPCOMING').length,
    [],
  );
  const pastCount = useMemo(
    () => PUBLIC_CAMPUS_EVENTS.filter((e) => e.phase === 'PAST').length,
    [],
  );

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PUBLIC_CAMPUS_EVENTS.filter((ev) => {
      const matchPhase = phaseFilter === 'ALL' || ev.phase === phaseFilter;
      const matchOrg = orgFilter === 'ALL' || ev.organizationShort === orgFilter;
      const matchArea = areaFilter === 'ALL' || ev.campusArea === areaFilter;
      const matchQ =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.organizationName.toLowerCase().includes(q) ||
        ev.venueName.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q);
      return matchPhase && matchOrg && matchArea && matchQ;
    });
  }, [phaseFilter, orgFilter, areaFilter, query]);

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = verifyCode.trim() || '33333333-3333-4333-8333-333333333333';
    router.push(`/verify/${encodeURIComponent(target)}`);
  };

  return (
    <div className="bg-[#F8FAFC]">
      {/* 1. RINGKASAN PORTAL (CLEAN INSTITUTIONAL MASTHEAD) */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-start lg:py-12">
          {/* Left: Apa itu SiPENA */}
          <div className="space-y-4 lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
              Fakultas Ilmu Komputer · Universitas Sriwijaya
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Sistem Pengelolaan &amp; Penjadwalan Event ORMAWA
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              <strong>SiPENA</strong> adalah portal resmi pengajuan proposal kegiatan, peminjaman
              gedung tanpa bentrok jadwal, pengesahan berjenjang (Dosen Pembina, BEM, Dekanat), dan
              publikasi jadwal acara ORMAWA/UKM Fasilkom Unsri Tahun Akademik 2026/2027.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button variant="primary" asChild>
                <Link href="/login">Masuk Portal Pengurus</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/register">Daftar Akun ORMAWA</Link>
              </Button>
              <Link
                href="/verifikasi"
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-[#1E3A8A] hover:underline"
              >
                <QrCode className="h-4 w-4" />
                Verifikasi Dokumen QR
              </Link>
            </div>
          </div>

          {/* Right: Ringkasan Aktivitas & Ruangan Hari Ini */}
          <div className="rounded-[12px] border border-slate-200 bg-slate-50/70 p-4 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-bold text-slate-900">Ringkasan Agenda Kampus</p>
                <p className="text-[11px] text-slate-500">Selasa, 8 Desember 2026</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                {ongoingEvents.length} Sedang Berlangsung
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 divide-x divide-slate-200 text-center">
              <div className="px-2">
                <p className="text-xl font-extrabold text-emerald-700">{ongoingEvents.length}</p>
                <p className="text-[11px] font-medium text-slate-500">Hari Ini</p>
              </div>
              <div className="px-2">
                <p className="text-xl font-extrabold text-[#1E3A8A]">{upcomingCount}</p>
                <p className="text-[11px] font-medium text-slate-500">Akan Datang</p>
              </div>
              <div className="px-2">
                <p className="text-xl font-extrabold text-slate-700">{pastCount}</p>
                <p className="text-[11px] font-medium text-slate-500">Terlaksana</p>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-slate-200 pt-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Berlangsung Hari Ini
              </p>
              {ongoingEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedEvent(ev)}
                  className="flex w-full items-start justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left transition-colors hover:border-[#1E3A8A]/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">{ev.title}</p>
                    <p className="truncate text-[11px] text-slate-500">
                      {ev.organizationShort} · {ev.venueName}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] font-semibold text-emerald-700">
                    {ev.timeLabel.replace(' WIB', '')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. DIREKTORI & JADWAL EVENT ORMAWA */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
              Daftar Event ORMAWA &amp; UKM Fasilkom
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Informasi kegiatan yang sedang berlangsung, terjadwal akan datang, serta arsip acara
              yang sudah terlaksana.
            </p>
          </div>
          <Link
            href="/agenda"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#1E3A8A] hover:underline"
          >
            Buka Halaman Agenda Penuh
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Filter Controls */}
        <div className="mt-5 flex flex-col gap-3 rounded-[12px] border border-slate-200 bg-white p-3.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                { key: 'ALL', label: `Semua (${PUBLIC_CAMPUS_EVENTS.length})` },
                { key: 'ONGOING', label: `Sedang Berlangsung (${ongoingEvents.length})` },
                { key: 'UPCOMING', label: `Akan Datang (${upcomingCount})` },
                { key: 'PAST', label: `Sudah Terlaksana (${pastCount})` },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setPhaseFilter(t.key)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                  phaseFilter === t.key
                    ? 'bg-[#1E3A8A] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Search & Dropdowns */}
          <div className="grid gap-2 sm:grid-cols-3 lg:w-[480px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari acara..."
                className="h-9 pl-8 text-xs"
              />
            </div>
            <SelectField
              value={orgFilter}
              onChange={(e) => setOrgFilter(e.target.value)}
              className="h-9 text-xs"
            >
              <option value="ALL">Semua ORMAWA</option>
              <option value="HIMSI">HIMSI</option>
              <option value="HMIF">HMIF</option>
              <option value="BEM">BEM Fasilkom</option>
              <option value="ROBOTIKA">UKM Robotika</option>
            </SelectField>
            <SelectField
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              className="h-9 text-xs"
            >
              <option value="ALL">Semua Kampus</option>
              <option value="Bukit">Kampus Bukit</option>
              <option value="Indralaya">Kampus Indralaya</option>
              <option value="Daring">Daring</option>
            </SelectField>
          </div>
        </div>

        {/* Event List */}
        {filteredEvents.length === 0 ? (
          <div className="mt-5 rounded-[12px] border border-slate-200 bg-white px-6 py-12 text-center">
            <p className="text-sm font-bold text-slate-900">Tidak ada event yang cocok</p>
            <p className="mt-1 text-xs text-slate-500">
              Ubah kata kunci pencarian atau pilih status agenda lainnya.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setPhaseFilter('ALL');
                setOrgFilter('ALL');
                setAreaFilter('ALL');
                setQuery('');
              }}
            >
              Reset Filter
            </Button>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-slate-200 overflow-hidden rounded-[12px] border border-slate-200 bg-white">
            {filteredEvents.map((ev) => {
              const meta = PHASE_META[ev.phase];
              return (
                <div
                  key={ev.id}
                  className={cn(
                    'flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-slate-50/80 sm:flex-row sm:items-center sm:p-5',
                    ev.phase === 'ONGOING' && 'border-l-4 border-l-emerald-600 bg-emerald-50/20',
                  )}
                >
                  <div className="flex items-start gap-4">
                    {/* Date Block */}
                    <div
                      className={cn(
                        'flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg border text-center',
                        ev.phase === 'ONGOING'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : ev.phase === 'UPCOMING'
                            ? 'border-blue-200 bg-blue-50/70 text-[#1E3A8A]'
                            : 'border-slate-200 bg-slate-50 text-slate-600',
                      )}
                    >
                      <span className="text-lg font-extrabold leading-none">{ev.dayNumber}</span>
                      <span className="mt-0.5 text-[10px] font-bold tracking-wider">
                        {ev.monthShort}
                      </span>
                    </div>

                    {/* Event Details */}
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold',
                            meta.badgeClass,
                          )}
                        >
                          <span className={cn('h-1.5 w-1.5 rounded-full', meta.dotClass)} />
                          {meta.label}
                        </span>
                        <span className="text-xs font-bold text-slate-700">
                          {ev.organizationShort}
                        </span>
                        <span className="text-xs text-slate-400">·</span>
                        <span className="text-xs text-slate-500">{ev.category}</span>
                        <span className="text-xs text-slate-400">·</span>
                        <span className="text-xs text-slate-500">{ev.mode}</span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900">{ev.title}</h3>
                      <p className="line-clamp-1 text-xs text-slate-600">{ev.summary}</p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                          {ev.dateLabel}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          {ev.timeLabel}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {ev.venueName}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {ev.participants} peserta
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-end sm:pl-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedEvent(ev)}
                    >
                      Detail &amp; Rundown
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. STATUS GEDUNG FASILKOM */}
      <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
        <div className="overflow-hidden rounded-[12px] border border-slate-200 bg-white">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Gedung &amp; Ruangan Terkelola di SiPENA
              </h2>
              <p className="text-xs text-slate-500">
                Pemakaian ruangan dikunci per slot jam agar tidak terjadi bentrok antar ORMAWA.
              </p>
            </div>
            <Link
              href="/login"
              className="text-xs font-semibold text-[#1E3A8A] hover:underline"
            >
              Masuk untuk mengajukan jadwal ruangan →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50 font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3">Gedung / Ruangan</th>
                  <th className="px-4 py-3">Lokasi</th>
                  <th className="px-4 py-3">Kapasitas</th>
                  <th className="px-4 py-3">Status Hari Ini</th>
                  <th className="px-5 py-3">Jadwal Terdekat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SAMPLE_VENUES.map((venue) => {
                  const liveEv = ongoingEvents.find((e) => e.venueName === venue.name);
                  const nextEv = PUBLIC_CAMPUS_EVENTS.find(
                    (e) => e.phase === 'UPCOMING' && e.venueName === venue.name,
                  );

                  return (
                    <tr key={venue.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-slate-900">{venue.name}</p>
                        <p className="font-mono text-[11px] text-slate-400">{venue.code}</p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{venue.building}</td>
                      <td className="px-4 py-3.5 font-semibold text-slate-800">
                        {venue.capacity} orang
                      </td>
                      <td className="px-4 py-3.5">
                        {liveEv ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                            Dipakai ({liveEv.organizationShort})
                          </span>
                        ) : (
                          <span className="text-slate-500">Tidak ada acara hari ini</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {nextEv ? (
                          <span>
                            <strong>{nextEv.dateLabel.split(',')[1]?.trim()}</strong> ·{' '}
                            {nextEv.organizationShort} ({nextEv.timeLabel})
                          </span>
                        ) : (
                          <span className="text-slate-400">Tersedia untuk diajukan</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 4. VERIFIKASI DOKUMEN RINGKAS */}
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <div className="flex flex-col justify-between gap-4 rounded-[12px] border border-slate-200 bg-white p-5 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#1E3A8A]">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Verifikasi Keaslian Lembar Pengesahan Digital
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Masukkan ID Tanda Tangan dari QR proposal ORMAWA untuk memeriksa keabsahan dokumen.
              </p>
            </div>
          </div>

          <form onSubmit={handleVerifySubmit} className="flex w-full gap-2 md:w-auto">
            <Input
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value)}
              placeholder="ID Tanda Tangan (UUID)..."
              className="h-9 font-mono text-xs md:w-72"
            />
            <Button variant="primary" size="sm" type="submit" className="shrink-0">
              Cek Dokumen
            </Button>
          </form>
        </div>
      </section>

      {/* EVENT DETAIL & RUNDOWN DIALOG */}
      <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
        <DialogContent className="max-w-lg">
          {selectedEvent && (
            <>
              <DialogHeader>
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                      PHASE_META[selectedEvent.phase].badgeClass,
                    )}
                  >
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        PHASE_META[selectedEvent.phase].dotClass,
                      )}
                    />
                    {PHASE_META[selectedEvent.phase].label}
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-400">
                    {selectedEvent.code}
                  </span>
                </div>
                <DialogTitle>{selectedEvent.title}</DialogTitle>
                <DialogDescription>{selectedEvent.organizationName}</DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-sm">
                <p className="leading-relaxed text-slate-600">{selectedEvent.summary}</p>

                <div className="grid gap-3 rounded-[10px] border border-slate-200 bg-slate-50 p-3.5 text-xs sm:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <CalendarDays className="mt-0.5 h-4 w-4 text-[#1E3A8A]" />
                    <div>
                      <p className="text-slate-400">Waktu Pelaksanaan</p>
                      <p className="font-bold text-slate-900">{selectedEvent.dateLabel}</p>
                      <p className="text-slate-600">{selectedEvent.timeLabel}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Building2 className="mt-0.5 h-4 w-4 text-[#1E3A8A]" />
                    <div>
                      <p className="text-slate-400">Tempat &amp; Mode</p>
                      <p className="font-bold text-slate-900">{selectedEvent.venueName}</p>
                      <p className="text-slate-600">
                        {selectedEvent.mode} · {selectedEvent.participants} peserta
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Susunan Acara
                  </p>
                  <div className="divide-y divide-slate-100 rounded-[10px] border border-slate-200">
                    {selectedEvent.rundown.map((item) => (
                      <div
                        key={`${item.time}-${item.activity}`}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                      >
                        <span className="shrink-0 font-mono font-semibold text-[#1E3A8A]">
                          {item.time}
                        </span>
                        <span className="flex-1 font-medium text-slate-800">{item.activity}</span>
                        <span className="text-slate-400">{item.pic}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
