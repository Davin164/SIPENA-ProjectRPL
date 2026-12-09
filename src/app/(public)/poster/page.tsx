'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Clock,
  Image as ImageIcon,
  MapPin,
  Search,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, SelectField } from '@/components/ui/input';
import type { PublicCampusEvent, PublicEventPhase } from '@/types/sipena';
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

export default function EventPostersPage() {
  const [eventsSource, setEventsSource] = useState<PublicCampusEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [phaseFilter, setPhaseFilter] = useState<'ALL' | PublicEventPhase>('ALL');
  const [orgFilter, setOrgFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<PublicCampusEvent | null>(null);

  useEffect(() => {
    fetch('/api/public/events', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.events)) {
          setEventsSource(data.events);
        }
      })
      .catch(() => undefined)
      .finally(() => setLoadingEvents(false));
  }, []);

  const orgOptions = useMemo(
    () => Array.from(new Set(eventsSource.map((e) => e.organizationShort))).sort(),
    [eventsSource],
  );

  const publishedEvents = useMemo(
    () => eventsSource.filter((e) => e.publishStatus === 'PUBLISHED'),
    [eventsSource],
  );

  const ongoingCount = useMemo(
    () => publishedEvents.filter((e) => e.phase === 'ONGOING').length,
    [publishedEvents],
  );
  const upcomingCount = useMemo(
    () => publishedEvents.filter((e) => e.phase === 'UPCOMING').length,
    [publishedEvents],
  );
  const pastCount = useMemo(
    () => publishedEvents.filter((e) => e.phase === 'PAST').length,
    [publishedEvents],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedEvents.filter((ev) => {
      const matchPhase = phaseFilter === 'ALL' || ev.phase === phaseFilter;
      const matchOrg = orgFilter === 'ALL' || ev.organizationShort === orgFilter;
      const matchQ =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.organizationName.toLowerCase().includes(q) ||
        ev.venueName.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q);
      return matchPhase && matchOrg && matchQ;
    });
  }, [publishedEvents, phaseFilter, orgFilter, query]);

  return (
    <div className="bg-[#F8FAFC]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Beranda
            </Link>
          </Button>
        </div>

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
              <ImageIcon className="h-3.5 w-3.5" />
              Galeri Resmi · Status Publish ({publishedEvents.length} Poster)
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Semua Poster Event ORMAWA &amp; UKM
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Kumpulan poster kegiatan resmi Fakultas Ilmu Komputer Universitas Sriwijaya TA
              2026/2027. Klik poster untuk melihat detail waktu, lokasi, dan rundown.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/agenda">Lihat Versi Daftar Agenda</Link>
          </Button>
        </div>

        {/* Filter Bar */}
        <div className="mt-6 flex flex-col gap-3 rounded-[12px] border border-slate-200 bg-white p-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                { key: 'ALL', label: `Semua (${publishedEvents.length})` },
                { key: 'ONGOING', label: `Sedang Berlangsung (${ongoingCount})` },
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

          <div className="grid gap-2 sm:grid-cols-2 lg:w-[360px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari poster acara..."
                className="h-9 pl-8 text-xs"
              />
            </div>
            <SelectField
              value={orgFilter}
              onChange={(e) => setOrgFilter(e.target.value)}
              className="h-9 text-xs"
            >
              <option value="ALL">Semua ORMAWA</option>
              {orgOptions.map((short) => (
                <option key={short} value={short}>
                  {short}
                </option>
              ))}
            </SelectField>
          </div>
        </div>

        {/* Poster Grid */}
        {loadingEvents ? (
          <div className="mt-6 rounded-[12px] border border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-500">
            Memuat galeri poster resmi dari database SiPENA...
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-6 rounded-[12px] border border-slate-200 bg-white px-6 py-14 text-center">
            <p className="text-sm font-bold text-slate-900">Tidak ada poster yang cocok</p>
            <p className="mt-1 text-xs text-slate-500">
              Ubah kata kunci pencarian atau pilih filter status lainnya.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setPhaseFilter('ALL');
                setOrgFilter('ALL');
                setQuery('');
              }}
            >
              Reset Filter
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((ev) => {
              const meta = PHASE_META[ev.phase];
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedEvent(ev)}
                  className="group relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden rounded-[14px] border border-slate-200 bg-slate-900 text-left shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                  <img
                    src={ev.posterUrl}
                    alt={`Poster ${ev.title}`}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/15 to-slate-950/95" />

                  <div className="relative z-10 flex items-center justify-between gap-2 p-4">
                    <span className="inline-flex items-center rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-[#1E3A8A] shadow-xs">
                      {ev.organizationShort} · FASILKOM
                    </span>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold shadow-xs',
                        ev.phase === 'ONGOING'
                          ? 'border-emerald-300 bg-emerald-500 text-white'
                          : ev.phase === 'PAST'
                            ? 'border-slate-400/40 bg-slate-800/85 text-slate-200'
                            : 'border-white/30 bg-slate-900/80 text-white',
                      )}
                    >
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          ev.phase === 'ONGOING'
                            ? 'bg-white'
                            : ev.phase === 'PAST'
                              ? 'bg-slate-400'
                              : 'bg-amber-400',
                        )}
                      />
                      {meta.label}
                    </span>
                  </div>

                  <div className="relative z-10 space-y-2.5 p-5 text-white">
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-amber-300">
                      <span>{ev.category}</span>
                      <span>·</span>
                      <span>{ev.mode}</span>
                      <span>·</span>
                      <span>PUBLISH</span>
                    </div>

                    <h2 className="text-lg font-extrabold leading-snug text-white">{ev.title}</h2>

                    <div className="space-y-1 border-t border-white/15 pt-2.5 text-xs text-slate-200">
                      <p className="flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span>
                          {ev.dateLabel} · {ev.timeLabel}
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span className="truncate">{ev.venueName}</span>
                      </p>
                    </div>

                    <p className="pt-1 text-[11px] font-bold text-amber-300 group-hover:underline">
                      Lihat Poster Penuh &amp; Rundown →
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Full Poster & Event Detail */}
      <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
        <DialogContent className="max-w-3xl">
          {selectedEvent && (
            <div className="grid gap-5 md:grid-cols-12">
              <div className="md:col-span-5">
                <div className="relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden rounded-[12px] border border-slate-200 bg-slate-900">
                  <img
                    src={selectedEvent.posterUrl}
                    alt={`Poster ${selectedEvent.title}`}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/70 via-transparent to-slate-950/90" />
                  <div className="relative z-10 p-3">
                    <span className="inline-flex rounded bg-white/95 px-2 py-0.5 text-[10px] font-extrabold text-[#1E3A8A]">
                      {selectedEvent.organizationShort} · FASILKOM UNSRI
                    </span>
                  </div>
                  <div className="relative z-10 space-y-1 p-4 text-white">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      {selectedEvent.category} · {selectedEvent.mode}
                    </p>
                    <p className="text-sm font-extrabold leading-snug">{selectedEvent.title}</p>
                    <p className="text-[11px] text-slate-200">
                      {selectedEvent.dateLabel} · {selectedEvent.timeLabel}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 md:col-span-7">
                <DialogHeader>
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                      Publish · {selectedEvent.publishedAt}
                    </span>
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
                  </div>
                  <DialogTitle>{selectedEvent.title}</DialogTitle>
                  <DialogDescription>
                    {selectedEvent.organizationName} · {selectedEvent.code}
                  </DialogDescription>
                </DialogHeader>

                <p className="text-sm leading-relaxed text-slate-600">{selectedEvent.summary}</p>

                <div className="grid gap-3 rounded-[10px] border border-slate-200 bg-slate-50 p-3.5 text-xs sm:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <Clock className="mt-0.5 h-4 w-4 text-[#1E3A8A]" />
                    <div>
                      <p className="text-slate-400">Kapan</p>
                      <p className="font-bold text-slate-900">{selectedEvent.dateLabel}</p>
                      <p className="text-slate-600">{selectedEvent.timeLabel}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Building2 className="mt-0.5 h-4 w-4 text-[#1E3A8A]" />
                    <div>
                      <p className="text-slate-400">Di mana</p>
                      <p className="font-bold text-slate-900">{selectedEvent.venueName}</p>
                      <p className="text-slate-600">
                        Kampus {selectedEvent.campusArea} · {selectedEvent.mode} (
                        {selectedEvent.participants} peserta)
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Susunan Acara (Rundown)
                  </p>
                  <div className="divide-y divide-slate-100 rounded-[10px] border border-slate-200">
                    {selectedEvent.rundown.map((item) => (
                      <div
                        key={`${item.time}-${item.activity}`}
                        className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs"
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
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
