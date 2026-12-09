'use client';

import { Building2, CalendarDays, Clock, MapPin, Search, Users } from 'lucide-react';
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

const PHASE_LABELS: Record<PublicEventPhase, { label: string; cls: string; dot: string }> = {
  ONGOING: {
    label: 'Sedang Berlangsung',
    cls: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    dot: 'bg-emerald-600',
  },
  UPCOMING: {
    label: 'Akan Datang',
    cls: 'border-blue-200 bg-blue-50 text-[#1E3A8A]',
    dot: 'bg-[#1E3A8A]',
  },
  PAST: {
    label: 'Sudah Terlaksana',
    cls: 'border-slate-200 bg-slate-100 text-slate-600',
    dot: 'bg-slate-400',
  },
};

export default function PublicAgendaPage() {
  const [eventsSource, setEventsSource] = useState<PublicCampusEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [phase, setPhase] = useState<'ALL' | PublicEventPhase>('ALL');
  const [orgFilter, setOrgFilter] = useState('ALL');
  const [areaFilter, setAreaFilter] = useState('ALL');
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return eventsSource.filter((ev) => {
      const matchPhase = phase === 'ALL' || ev.phase === phase;
      const matchOrg = orgFilter === 'ALL' || ev.organizationShort === orgFilter;
      const matchArea = areaFilter === 'ALL' || ev.campusArea === areaFilter;
      const matchQ =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.organizationName.toLowerCase().includes(q) ||
        ev.venueName.toLowerCase().includes(q);
      return matchPhase && matchOrg && matchArea && matchQ;
    });
  }, [eventsSource, phase, orgFilter, areaFilter, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
          Agenda Resmi Kemahasiswaan · TA 2026/2027
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Jadwal Event ORMAWA &amp; UKM Fasilkom Unsri
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Daftar lengkap kegiatan yang sedang berlangsung, dijadwalkan akan datang, serta arsip
          kegiatan yang telah dilaksanakan.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-3 rounded-[12px] border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1">
          {(
            [
              { key: 'ALL', label: `Semua (${eventsSource.length})` },
              {
                key: 'ONGOING',
                label: `Sedang Berlangsung (${eventsSource.filter((e) => e.phase === 'ONGOING').length})`,
              },
              {
                key: 'UPCOMING',
                label: `Akan Datang (${eventsSource.filter((e) => e.phase === 'UPCOMING').length})`,
              },
              {
                key: 'PAST',
                label: `Sudah Terlaksana (${eventsSource.filter((e) => e.phase === 'PAST').length})`,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setPhase(item.key)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                phase === item.key
                  ? 'bg-[#1E3A8A] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="grid gap-2 sm:grid-cols-3 lg:w-[480px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari event atau gedung..."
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
            <option value="ALL">Semua Lokasi</option>
            <option value="Bukit">Kampus Bukit</option>
            <option value="Indralaya">Kampus Indralaya</option>
            <option value="Daring">Daring</option>
          </SelectField>
        </div>
      </div>

      {/* Cards Grid */}
      {loadingEvents ? (
        <div className="mt-6 rounded-[12px] border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
          Memuat jadwal agenda resmi dari database SiPENA...
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 rounded-[12px] border border-slate-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-bold text-slate-900">Tidak ada event ditemukan</p>
          <p className="mt-1 text-xs text-slate-500">
            Coba atur ulang filter pencarian untuk melihat agenda lainnya.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              setPhase('ALL');
              setOrgFilter('ALL');
              setAreaFilter('ALL');
              setQuery('');
            }}
          >
            Reset Filter
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ev) => {
            const meta = PHASE_LABELS[ev.phase];
            return (
              <div
                key={ev.id}
                className={cn(
                  'flex flex-col justify-between rounded-[12px] border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300',
                  ev.phase === 'ONGOING' && 'border-emerald-300',
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                        meta.cls,
                      )}
                    >
                      <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
                      {meta.label}
                    </span>
                    <span className="text-xs font-bold text-slate-700">{ev.organizationShort}</span>
                  </div>

                  <h2 className="mt-3 text-base font-bold leading-snug text-slate-900">
                    {ev.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {ev.summary}
                  </p>

                  <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <p className="flex items-center gap-2">
                      <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                      <span className="font-semibold">{ev.dateLabel}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>{ev.timeLabel}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span className="truncate">{ev.venueName}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Users className="h-3.5 w-3.5" />
                    {ev.participants} peserta
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedEvent(ev)}>
                    Detail &amp; Rundown →
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
        <DialogContent className="max-w-lg">
          {selectedEvent && (
            <>
              <DialogHeader>
                <div className="mb-1 flex items-center gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                      PHASE_LABELS[selectedEvent.phase].cls,
                    )}
                  >
                    <span
                      className={cn('h-1.5 w-1.5 rounded-full', PHASE_LABELS[selectedEvent.phase].dot)}
                    />
                    {PHASE_LABELS[selectedEvent.phase].label}
                  </span>
                  <span className="font-mono text-xs text-slate-400">{selectedEvent.code}</span>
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
                      <p className="text-slate-400">Waktu</p>
                      <p className="font-bold text-slate-900">{selectedEvent.dateLabel}</p>
                      <p className="text-slate-600">{selectedEvent.timeLabel}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Building2 className="mt-0.5 h-4 w-4 text-[#1E3A8A]" />
                    <div>
                      <p className="text-slate-400">Lokasi</p>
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
