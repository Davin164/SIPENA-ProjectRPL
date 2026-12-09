'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock,
  HelpCircle,
  Image as ImageIcon,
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

const LANDING_FAQS = [
  {
    q: 'Apa itu SiPENA Fasilkom Unsri?',
    a: 'SiPENA (Sistem Pemberkasan & Penjadwalan Event) adalah portal resmi Fakultas Ilmu Komputer Universitas Sriwijaya untuk pengelolaan proposal kegiatan, penjadwalan ruangan agar tidak bentrok, serta publikasi jadwal dan poster event ORMAWA/UKM.',
  },
  {
    q: 'Siapa saja yang dapat menggunakan web SiPENA?',
    a: 'Mahasiswa umum dan masyarakat kampus dapat melihat jadwal serta poster event secara langsung tanpa login. Sementara fitur pengajuan dan pengesahan kegiatan digunakan oleh akun resmi pengurus ORMAWA/UKM, Dosen Pembina, BEM, dan Dekanat.',
  },
  {
    q: 'Bagaimana cara melihat jadwal dan lokasi event ORMAWA terbaru?',
    a: 'Seluruh kegiatan yang telah disetujui dan berstatus Publish tampil otomatis di halaman Beranda, Agenda Event, dan Galeri Poster lengkap dengan tanggal, jam, lokasi ruangan, penyelenggara, serta susunan acara.',
  },
  {
    q: 'Bagaimana cara mengikuti event yang ditampilkan di SiPENA?',
    a: 'Klik salah satu event atau poster kegiatan untuk melihat detail waktu, tempat, mode pelaksanaan (Offline, Hybrid, atau Online), dan penyelenggaranya. Pendaftaran peserta mengikuti informasi resmi dari masing-masing ORMAWA/UKM penyelenggara.',
  },
  {
    q: 'Bagaimana cara mengecek keaslian dokumen yang dikeluarkan SiPENA?',
    a: 'Pindai QR Code pada Lembar Pengesahan dokumen menggunakan kamera ponsel, atau buka menu Verifikasi Dokumen lalu masukkan kode ID tanda tangan untuk melihat detail pengesahan resminya.',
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
      {/* 1. ABOUT WEB SiPENA */}
      <section id="tentang" className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-12">
          <div className="space-y-4 lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
              Fakultas Ilmu Komputer · Universitas Sriwijaya
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              SiPENA — Portal Pemberkasan &amp; Publikasi Event ORMAWA
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              <strong>SiPENA</strong> adalah web resmi pengelolaan kegiatan organisasi mahasiswa
              (ORMAWA &amp; UKM) Fasilkom Unsri. Sistem ini menyatukan pengajuan proposal kegiatan,
              penguncian jadwal ruangan agar tidak bentrok, pengesahan tanda tangan QR digital
              berjenjang (Dosen Pembina → BEM → Dekanat), hingga publikasi resmi event kampus yang
              sudah disetujui.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button variant="primary" asChild>
                <a href="#event-publish">Lihat Event Terpublikasi</a>
              </Button>
              <Button variant="outline" asChild>
                <a href="#poster-event">Galeri Poster</a>
              </Button>
              <Link
                href="/login"
                className="inline-flex items-center gap-1 px-2 py-2 text-sm font-semibold text-[#1E3A8A] hover:underline"
              >
                Masuk Portal Pengurus
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-[12px] border border-slate-200 bg-slate-50/80 p-5 lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
              Tentang Web Ini
            </p>
            <ul className="mt-3 space-y-3 text-xs leading-relaxed text-slate-600">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  <strong className="text-slate-900">Hanya Event Berstatus Publish:</strong> Setiap
                  acara di halaman ini sudah disahkan resmi oleh Pembina, BEM, dan Dekanat beserta
                  slot gedung yang terkonfirmasi.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  <strong className="text-slate-900">Informasi Lengkap &amp; Poster:</strong>{' '}
                  Mahasiswa umum dapat melihat jadwal pelaksanaan, lokasi ruangan, poster acara,
                  dan rundown tanpa perlu login.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  <strong className="text-slate-900">Akses Pengurus Tertutup:</strong> Akun pengaju
                  ORMAWA dibatasi maksimal 5 pengurus inti per organisasi dan dikelola tiap periode
                  oleh Superadmin Kampus.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 2. DAFTAR EVENT BERSTATUS PUBLISH */}
      <section id="event-publish" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                Status: Publish ({publishedEvents.length} Event)
              </span>
            </div>
            <h2 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Event ORMAWA &amp; UKM Terpublikasi
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Informasi resmi waktu, lokasi ruangan, penyelenggara, dan rincian acara yang telah
              disahkan dan dipublikasikan.
            </p>
          </div>
          <Link
            href="/agenda"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#1E3A8A] hover:underline"
          >
            Buka Agenda Penuh
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Filter Controls */}
        <div className="mt-5 flex flex-col gap-3 rounded-[12px] border border-slate-200 bg-white p-3.5 lg:flex-row lg:items-center lg:justify-between">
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

          <div className="grid gap-2 sm:grid-cols-3 lg:w-[480px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari acara atau gedung..."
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

        {/* Published Event List */}
        {loadingEvents ? (
          <div className="mt-5 rounded-[12px] border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
            Memuat daftar event terpublikasi dari database SiPENA...
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="mt-5 rounded-[12px] border border-slate-200 bg-white px-6 py-12 text-center">
            <p className="text-sm font-bold text-slate-900">Tidak ada event yang cocok</p>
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
                    {/* Small Poster Thumbnail + Date */}
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(ev)}
                      className="group relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-900 text-left shadow-xs"
                      title={`Lihat poster ${ev.title}`}
                    >
                      <img
                        src={ev.posterUrl}
                        alt={`Poster ${ev.title}`}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-slate-950/75 px-1 py-0.5 text-center text-white">
                        <span className="block text-xs font-extrabold leading-none">
                          {ev.dayNumber}
                        </span>
                        <span className="block text-[9px] font-bold tracking-wider text-slate-200">
                          {ev.monthShort}
                        </span>
                      </div>
                    </button>

                    {/* Info Event: Kapan, Di mana, Penyelenggara, dll. */}
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                          Publish
                        </span>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold',
                            meta.badgeClass,
                          )}
                        >
                          <span className={cn('h-1.5 w-1.5 rounded-full', meta.dotClass)} />
                          {meta.label}
                        </span>
                        <span className="text-xs font-bold text-slate-800">
                          {ev.organizationShort}
                        </span>
                        <span className="text-xs text-slate-300">·</span>
                        <span className="text-xs text-slate-500">{ev.category}</span>
                        <span className="text-xs text-slate-300">·</span>
                        <span className="text-xs text-slate-500">{ev.mode}</span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900">{ev.title}</h3>
                      <p className="line-clamp-1 text-xs text-slate-600">{ev.summary}</p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5 text-[#1E3A8A]" />
                          <strong>Kapan:</strong> {ev.dateLabel}, {ev.timeLabel}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#1E3A8A]" />
                          <strong>Di mana:</strong> {ev.venueName} ({ev.campusArea})
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {ev.participants} peserta
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-end sm:pl-4">
                    <Button variant="outline" size="sm" onClick={() => setSelectedEvent(ev)}>
                      Poster &amp; Detail
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. POSTER EVENT-EVENT TERPUBLIKASI */}
      <section id="poster-event" className="border-y border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
                <ImageIcon className="h-3.5 w-3.5" />
                Publikasi Visual Kampus
              </p>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                Poster Event ORMAWA
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Poster resmi kegiatan yang sedang berlangsung dan akan datang. Klik poster untuk
                memperbesar dan melihat detail lengkap.
              </p>
            </div>
            <Link
              href="/poster"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#1E3A8A] hover:underline"
            >
              Lihat Semua Poster ({publishedEvents.length})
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
                  className="group relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden rounded-[14px] border border-slate-200 bg-slate-900 text-left shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Poster Artwork */}
                  <img
                    src={ev.posterUrl}
                    alt={`Poster ${ev.title}`}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  {/* Top + Bottom Scrim for Sharp Readability */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/15 to-slate-950/95" />

                  {/* Poster Top Strip */}
                  <div className="relative z-10 flex items-center justify-between gap-2 p-4">
                    <span className="inline-flex items-center rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-[#1E3A8A] shadow-xs">
                      {ev.organizationShort} · FASILKOM
                    </span>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold shadow-xs',
                        ev.phase === 'ONGOING'
                          ? 'border-emerald-300 bg-emerald-500 text-white'
                          : 'border-white/30 bg-slate-900/80 text-white',
                      )}
                    >
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          ev.phase === 'ONGOING' ? 'bg-white' : 'bg-amber-400',
                        )}
                      />
                      {meta.label}
                    </span>
                  </div>

                  {/* Poster Bottom Typography */}
                  <div className="relative z-10 space-y-2.5 p-5 text-white">
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-amber-300">
                      <span>{ev.category}</span>
                      <span>·</span>
                      <span>{ev.mode}</span>
                      <span>·</span>
                      <span>PUBLISH</span>
                    </div>

                    <h3 className="text-lg font-extrabold leading-snug text-white">{ev.title}</h3>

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

          <div className="mt-8 flex justify-center">
            <Button variant="outline" size="lg" asChild>
              <Link href="/poster">
                See More Poster ({publishedEvents.length} Event Terpublikasi)
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 4. FAQ WEB SiPENA */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
            <HelpCircle className="h-3.5 w-3.5" />
            Bantuan &amp; Informasi
          </p>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            FAQ — Pertanyaan yang Sering Diajukan
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Penjelasan singkat mengenai penggunaan dan aturan portal SiPENA Fasilkom Unsri.
          </p>
        </div>

        <div className="mt-6 divide-y divide-slate-200 overflow-hidden rounded-[12px] border border-slate-200 bg-white">
          {LANDING_FAQS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm font-bold text-slate-900">{item.q}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200',
                      isOpen && 'rotate-180 text-[#1E3A8A]',
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* MODAL POSTER PENUH & DETAIL EVENT */}
      <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
        <DialogContent className="max-w-3xl">
          {selectedEvent && (
            <div className="grid gap-5 md:grid-cols-12">
              {/* Left: Full Poster Preview */}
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

              {/* Right: Complete Info & Rundown */}
              <div className="flex flex-col justify-between space-y-4 md:col-span-7">
                <div className="space-y-4">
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
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
