'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CalendarDays,
  ChevronDown,
  Clock,
  MapPin,
  Search,
  Users,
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
import { cn, formatCampusLabel, formatEventLocation } from '@/lib/utils';

const PHASE_META: Record<PublicEventPhase, { label: string; badgeClass: string }> = {
  ONGOING: {
    label: 'Sedang Berlangsung',
    badgeClass: 'bg-emerald-50 text-emerald-700',
  },
  UPCOMING: {
    label: 'Akan Datang',
    badgeClass: 'bg-blue-50 text-[#1E3A8A]',
  },
  PAST: {
    label: 'Selesai',
    badgeClass: 'bg-slate-100 text-slate-600',
  },
};

const LANDING_FAQS = [
  {
    q: 'Apa itu SiPENA Fasilkom Unsri?',
    a: 'SiPENA adalah portal resmi Fakultas Ilmu Komputer Universitas Sriwijaya untuk pengajuan proposal kegiatan, penjadwalan ruangan tanpa bentrok, serta publikasi jadwal dan poster event ORMAWA/UKM.',
  },
  {
    q: 'Siapa saja yang dapat menggunakan SiPENA?',
    a: 'Mahasiswa dan masyarakat kampus dapat melihat jadwal serta poster event langsung tanpa login. Fitur pengajuan dan pengesahan digunakan oleh akun resmi pengurus ORMAWA/UKM, Dosen Pembina, BEM, dan Dekanat.',
  },
  {
    q: 'Bagaimana cara melihat jadwal dan lokasi event terbaru?',
    a: 'Semua kegiatan yang telah disetujui dan dipublikasikan tampil otomatis di halaman Beranda, Agenda Event, dan Poster Event lengkap dengan tanggal, jam, lokasi, penyelenggara, serta susunan acara.',
  },
  {
    q: 'Bagaimana cara mendaftar atau mengikuti event?',
    a: 'Klik salah satu event atau poster untuk melihat detail waktu, tempat, dan penyelenggara. Pendaftaran peserta mengikuti tautan atau ketentuan resmi dari masing-masing ORMAWA/UKM penyelenggara.',
  },
  {
    q: 'Bagaimana cara mengecek keaslian dokumen pengesahan?',
    a: 'Pindai QR Code pada Lembar Pengesahan dokumen dengan kamera ponsel, atau buka menu Verifikasi Dokumen lalu masukkan ID tanda tangan untuk melihat catatan resminya.',
  },
];

export default function LandingPage() {
  const [eventsSource, setEventsSource] = useState<PublicCampusEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [phaseFilter, setPhaseFilter] = useState<'ALL' | PublicEventPhase>('ALL');
  const [orgFilter, setOrgFilter] = useState('ALL');
  const [areaFilter, setAreaFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<PublicCampusEvent | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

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

  const posterEvents = useMemo(
    () => publishedEvents.filter((e) => e.phase === 'ONGOING' || e.phase === 'UPCOMING').slice(0, 3),
    [publishedEvents],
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

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedEvents.filter((ev) => {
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
  }, [publishedEvents, phaseFilter, orgFilter, areaFilter, query]);

  return (
    <div className="bg-[#F8FAFC]">
      {/* 1. ABOUT */}
      <section id="tentang" className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="max-w-2xl space-y-4">
            <p className="text-xs font-semibold text-[#1E3A8A]">
              Fakultas Ilmu Komputer, Universitas Sriwijaya
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Portal Pemberkasan &amp; Jadwal Event ORMAWA
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              SiPENA menyatukan pengajuan proposal kegiatan, penjadwalan ruangan tanpa bentrok,
              pengesahan QR berjenjang, dan publikasi jadwal resmi kegiatan mahasiswa Fasilkom Unsri.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button variant="primary" asChild>
                <a href="#event-publish">Lihat Daftar Event</a>
              </Button>
              <Button variant="outline" asChild>
                <a href="#poster-event">Galeri Poster</a>
              </Button>
              <Link
                href="/login"
                className="inline-flex items-center gap-1 px-2 py-2 text-sm font-medium text-[#1E3A8A] hover:underline"
              >
                Masuk Portal Pengurus
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {!loadingEvents && publishedEvents.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 text-xs text-slate-500">
                <span>
                  <strong className="font-semibold text-slate-900">{publishedEvents.length}</strong>{' '}
                  event terpublikasi
                </span>
                <span>
                  <strong className="font-semibold text-emerald-700">{ongoingCount}</strong> sedang
                  berlangsung
                </span>
                <span>
                  <strong className="font-semibold text-[#1E3A8A]">{upcomingCount}</strong> akan
                  datang
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. DAFTAR EVENT TERPUBLIKASI */}
      <section id="event-publish" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Event ORMAWA &amp; UKM
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Jadwal resmi kegiatan yang telah disetujui dan dipublikasikan.
            </p>
          </div>
          <Link
            href="/agenda"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#1E3A8A] hover:underline"
          >
            Semua agenda
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                { key: 'ALL', label: `Semua (${publishedEvents.length})` },
                { key: 'ONGOING', label: `Berlangsung (${ongoingCount})` },
                { key: 'UPCOMING', label: `Akan Datang (${upcomingCount})` },
                { key: 'PAST', label: `Selesai (${pastCount})` },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setPhaseFilter(t.key)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                  phaseFilter === t.key
                    ? 'bg-[#1E3A8A] text-white'
                    : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900',
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid gap-2 sm:grid-cols-3 lg:w-[460px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari acara atau lokasi..."
                className="h-9 bg-white pl-8 text-xs"
              />
            </div>
            <SelectField
              value={orgFilter}
              onChange={(e) => setOrgFilter(e.target.value)}
              className="h-9 bg-white text-xs"
            >
              <option value="ALL">Semua ORMAWA</option>
              {orgOptions.map((short) => (
                <option key={short} value={short}>
                  {short}
                </option>
              ))}
            </SelectField>
            <SelectField
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              className="h-9 bg-white text-xs"
            >
              <option value="ALL">Semua Lokasi</option>
              <option value="Bukit">Kampus Bukit</option>
              <option value="Indralaya">Kampus Indralaya</option>
              <option value="Daring">Daring</option>
            </SelectField>
          </div>
        </div>

        {/* Event List */}
        {loadingEvents ? (
          <div className="mt-6 rounded-xl bg-white px-6 py-12 text-center text-sm text-slate-500">
            Memuat daftar event...
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="mt-6 rounded-xl bg-white px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-900">Tidak ada event yang cocok</p>
            <p className="mt-1 text-xs text-slate-500">
              Coba ubah kata kunci pencarian atau filter lainnya.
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
          <div className="mt-5 space-y-2.5">
            {filteredEvents.map((ev) => {
              const meta = PHASE_META[ev.phase];
              return (
                <div
                  key={ev.id}
                  className="flex flex-col justify-between gap-4 rounded-xl bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/60 transition-all hover:ring-slate-300/90 sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="flex items-start gap-4">
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(ev)}
                      className="group relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-900 text-left"
                      title={`Lihat poster ${ev.title}`}
                    >
                      <img
                        src={ev.posterUrl}
                        alt={`Poster ${ev.title}`}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-slate-950/75 px-1 py-0.5 text-center text-white">
                        <span className="block text-xs font-bold leading-none">{ev.dayNumber}</span>
                        <span className="block text-[9px] font-semibold text-slate-200">
                          {ev.monthShort}
                        </span>
                      </div>
                    </button>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium',
                            meta.badgeClass,
                          )}
                        >
                          {meta.label}
                        </span>
                        <span className="font-semibold text-slate-800">{ev.organizationShort}</span>
                        <span className="text-slate-400">{ev.category}</span>
                      </div>

                      <h3 className="text-base font-semibold text-slate-900">{ev.title}</h3>
                      <p className="line-clamp-1 text-xs text-slate-500">{ev.summary}</p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                          {ev.dateLabel}, {ev.timeLabel}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {formatEventLocation(ev.venueName, ev.campusArea)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {ev.participants} peserta
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-end sm:pl-4">
                    <Button variant="ghost" size="sm" onClick={() => setSelectedEvent(ev)}>
                      Detail
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. POSTER EVENT */}
      <section id="poster-event" className="bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Poster Event
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Kegiatan yang sedang berlangsung dan akan datang. Klik poster untuk melihat rincian.
              </p>
            </div>
            <Link
              href="/poster"
              className="inline-flex items-center gap-1 text-sm font-medium text-[#1E3A8A] hover:underline"
            >
              Semua poster ({publishedEvents.length})
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posterEvents.map((ev) => {
              const meta = PHASE_META[ev.phase];
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedEvent(ev)}
                  className="group relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden rounded-2xl bg-slate-900 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <img
                    src={ev.posterUrl}
                    alt={`Poster ${ev.title}`}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/60 via-transparent to-slate-950/90" />

                  <div className="relative z-10 flex items-center justify-between gap-2 p-4">
                    <span className="rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#1E3A8A]">
                      {ev.organizationShort}
                    </span>
                    <span
                      className={cn(
                        'rounded-md px-2 py-0.5 text-[11px] font-medium',
                        ev.phase === 'ONGOING'
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-900/75 text-white',
                      )}
                    >
                      {meta.label}
                    </span>
                  </div>

                  <div className="relative z-10 space-y-2 p-5 text-white">
                    <h3 className="text-lg font-bold leading-snug text-white">{ev.title}</h3>
                    <div className="space-y-1 text-xs text-slate-200">
                      <p className="flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                        <span>
                          {ev.dateLabel}, {ev.timeLabel}
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                        <span className="truncate">
                          {formatEventLocation(ev.venueName, ev.campusArea)}
                        </span>
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex justify-center">
            <Button variant="outline" asChild>
              <Link href="/poster">
                Lihat Semua Poster
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 4. FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="text-center">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Pertanyaan Umum
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Informasi singkat seputar penggunaan portal SiPENA Fasilkom Unsri.
          </p>
        </div>

        <div className="mt-8 divide-y divide-slate-200/70">
          {LANDING_FAQS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q} className="py-1">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm font-semibold text-slate-900">{item.q}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200',
                      isOpen && 'rotate-180 text-[#1E3A8A]',
                    )}
                  />
                </button>
                {isOpen && (
                  <p className="pb-4 pr-8 text-sm leading-relaxed text-slate-600">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* MODAL POSTER & DETAIL EVENT */}
      <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
        <DialogContent className="max-w-3xl">
          {selectedEvent && (
            <div className="grid gap-6 md:grid-cols-12">
              <div className="md:col-span-5">
                <div className="relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden rounded-xl bg-slate-900">
                  <img
                    src={selectedEvent.posterUrl}
                    alt={`Poster ${selectedEvent.title}`}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/60 via-transparent to-slate-950/90" />
                  <div className="relative z-10 p-3">
                    <span className="inline-flex rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[#1E3A8A]">
                      {selectedEvent.organizationShort}
                    </span>
                  </div>
                  <div className="relative z-10 space-y-1 p-4 text-white">
                    <p className="text-sm font-bold leading-snug">{selectedEvent.title}</p>
                    <p className="text-[11px] text-slate-200">
                      {selectedEvent.dateLabel}, {selectedEvent.timeLabel}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between space-y-4 md:col-span-7">
                <div className="space-y-4">
                  <DialogHeader>
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
                          PHASE_META[selectedEvent.phase].badgeClass,
                        )}
                      >
                        {PHASE_META[selectedEvent.phase].label}
                      </span>
                      <span className="text-xs text-slate-400">{selectedEvent.code}</span>
                    </div>
                    <DialogTitle>{selectedEvent.title}</DialogTitle>
                    <DialogDescription>{selectedEvent.organizationName}</DialogDescription>
                  </DialogHeader>

                  <p className="text-sm leading-relaxed text-slate-600">{selectedEvent.summary}</p>

                  <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
                    <div className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 text-slate-400" />
                      <div>
                        <p className="text-slate-400">Waktu</p>
                        <p className="font-semibold text-slate-900">{selectedEvent.dateLabel}</p>
                        <p className="text-slate-600">{selectedEvent.timeLabel}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Building2 className="mt-0.5 h-4 w-4 text-slate-400" />
                      <div>
                        <p className="text-slate-400">Lokasi</p>
                        <p className="font-semibold text-slate-900">{selectedEvent.venueName}</p>
                        <p className="text-slate-600">
                          {formatCampusLabel(selectedEvent.campusArea)}, {selectedEvent.participants}{' '}
                          peserta
                        </p>
                      </div>
                    </div>
                  </div>

                  {selectedEvent.rundown.length > 0 && (
                    <div>
                      <p className="mb-2 text-xs font-semibold text-slate-500">Susunan Acara</p>
                      <div className="divide-y divide-slate-100">
                        {selectedEvent.rundown.map((item) => (
                          <div
                            key={`${item.time}-${item.activity}`}
                            className="flex items-center justify-between gap-3 py-2 text-xs"
                          >
                            <span className="shrink-0 font-mono text-slate-500">{item.time}</span>
                            <span className="flex-1 font-medium text-slate-800">
                              {item.activity}
                            </span>
                            <span className="text-slate-400">{item.pic}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
