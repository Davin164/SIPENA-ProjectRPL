'use client';

import { ArrowRight, Building2, CalendarDays, Clock, MapPin, Search, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { MotionReveal } from '@/components/shared/motion-reveal';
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

const PHASE_ORDER: Record<PublicEventPhase, number> = {
  ONGOING: 0,
  UPCOMING: 1,
  PAST: 2,
};

const PHASE_LABELS: Record<PublicEventPhase, { label: string; cls: string }> = {
  ONGOING: {
    label: 'Sedang Berlangsung',
    cls: 'bg-emerald-50 text-emerald-700',
  },
  UPCOMING: {
    label: 'Akan Datang',
    cls: 'bg-blue-50 text-[#1E3A8A]',
  },
  PAST: {
    label: 'Selesai',
    cls: 'bg-slate-100 text-slate-600',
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
    return eventsSource
      .filter((ev) => {
        const matchPhase = phase === 'ALL' || ev.phase === phase;
        const matchOrg = orgFilter === 'ALL' || ev.organizationShort === orgFilter;
        const matchArea = areaFilter === 'ALL' || ev.campusArea === areaFilter;
        const matchQ =
          !q ||
          ev.title.toLowerCase().includes(q) ||
          ev.organizationName.toLowerCase().includes(q) ||
          ev.venueName.toLowerCase().includes(q);
        return matchPhase && matchOrg && matchArea && matchQ;
      })
      .sort((a, b) => PHASE_ORDER[a.phase] - PHASE_ORDER[b.phase]);
  }, [eventsSource, phase, orgFilter, areaFilter, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="animate-fade-up">
        <p className="text-xs font-semibold text-[#1E3A8A]">Agenda Kemahasiswaan, TA 2026/2027</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Jadwal Event ORMAWA &amp; UKM
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Daftar lengkap kegiatan yang sedang berlangsung, akan datang, dan telah selesai.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1">
          {(
            [
              { key: 'ALL', label: `Semua (${eventsSource.length})` },
              {
                key: 'ONGOING',
                label: `Berlangsung (${eventsSource.filter((e) => e.phase === 'ONGOING').length})`,
              },
              {
                key: 'UPCOMING',
                label: `Akan Datang (${eventsSource.filter((e) => e.phase === 'UPCOMING').length})`,
              },
              {
                key: 'PAST',
                label: `Selesai (${eventsSource.filter((e) => e.phase === 'PAST').length})`,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setPhase(item.key)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                phase === item.key
                  ? 'bg-[#1E3A8A] text-white'
                  : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="grid gap-2 sm:grid-cols-3 lg:w-[460px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari event atau lokasi..."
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

      {/* Cards Grid */}
      {loadingEvents ? (
        <div className="mt-6 rounded-xl bg-white px-6 py-12 text-center text-sm text-slate-500">
          Memuat jadwal agenda...
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 rounded-xl bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold text-slate-900">Tidak ada event ditemukan</p>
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
          {filtered.map((ev, idx) => {
            const meta = PHASE_LABELS[ev.phase];
            return (
              <MotionReveal key={ev.id} delayMs={Math.min(idx * 50, 240)}>
                <div className="group flex h-full flex-col justify-between rounded-xl bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/60 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-slate-300/90">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium',
                          meta.cls,
                        )}
                      >
                        {ev.phase === 'ONGOING' && (
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        )}
                        {meta.label}
                      </span>
                      <span className="text-xs font-semibold text-slate-600">
                        {ev.organizationShort}
                      </span>
                    </div>

                    <h2 className="mt-3 text-base font-semibold leading-snug text-slate-900 transition-colors group-hover:text-[#1E3A8A]">
                      {ev.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                      {ev.summary}
                    </p>

                    <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                      <p className="flex items-center gap-2">
                        <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                        <span className="font-medium text-slate-700">{ev.dateLabel}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>{ev.timeLabel}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        <span className="truncate">
                          {formatEventLocation(ev.venueName, ev.campusArea)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between pt-2">
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <Users className="h-3.5 w-3.5" />
                      {ev.participants} peserta
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedEvent(ev)}>
                      Detail
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Button>
                  </div>
                </div>
              </MotionReveal>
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
                      'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
                      PHASE_LABELS[selectedEvent.phase].cls,
                    )}
                  >
                    {PHASE_LABELS[selectedEvent.phase].label}
                  </span>
                  <span className="font-mono text-xs text-slate-400">{selectedEvent.code}</span>
                </div>
                <DialogTitle>{selectedEvent.title}</DialogTitle>
                <DialogDescription>{selectedEvent.organizationName}</DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-sm">
                <p className="leading-relaxed text-slate-600">{selectedEvent.summary}</p>
                <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
                  <div className="flex items-start gap-2.5">
                    <CalendarDays className="mt-0.5 h-4 w-4 text-slate-400" />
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
                          <span className="flex-1 font-medium text-slate-800">{item.activity}</span>
                          <span className="text-slate-400">{item.pic}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
