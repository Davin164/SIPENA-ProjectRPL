'use client';

import {
  Building2,
  CalendarDays,
  Clock,
  Globe,
  MapPin,
  Search,
  Users,
  Video,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { SlotStatusBadge, StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, SelectField } from '@/components/ui/input';
import { SAMPLE_ORGANIZATIONS, SAMPLE_SUBMISSIONS, SAMPLE_VENUES, type SampleSubmission } from '@/lib/sample-data';

export default function PublicAgendaPage() {
  const [query, setQuery] = useState('');
  const [orgFilter, setOrgFilter] = useState('ALL');
  const [venueFilter, setVenueFilter] = useState('ALL');
  const [modeFilter, setModeFilter] = useState('ALL');
  const [selectedEvent, setSelectedEvent] = useState<SampleSubmission | null>(null);

  // Public agenda showcases approved / scheduled / archived campus activities
  const publicEvents = useMemo(
    () =>
      SAMPLE_SUBMISSIONS.filter((s) =>
        ['DISETUJUI', 'PELAKSANAAN', 'MENUNGGU_VERIFIKASI_LPJ_SPJ', 'SELESAI_ARSIP', 'REVIEW_DEKANAT'].includes(
          s.status,
        ),
      ),
    [],
  );

  const filtered = useMemo(() => {
    return publicEvents.filter((ev) => {
      const matchQuery =
        !query.trim() ||
        ev.title.toLowerCase().includes(query.toLowerCase()) ||
        ev.organizationName.toLowerCase().includes(query.toLowerCase()) ||
        ev.venueName.toLowerCase().includes(query.toLowerCase());
      const matchOrg = orgFilter === 'ALL' || ev.organizationShort === orgFilter;
      const matchVenue = venueFilter === 'ALL' || ev.venueName === venueFilter;
      const matchMode = modeFilter === 'ALL' || ev.eventMode === modeFilter;
      return matchQuery && matchOrg && matchVenue && matchMode;
    });
  }, [publicEvents, query, orgFilter, venueFilter, modeFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <Badge variant="primary">Portal Publik · Tanpa Login</Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Agenda Kegiatan Kampus Fasilkom Unsri
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Jadwal resmi kegiatan ORMAWA dan UKM Fakultas Ilmu Komputer yang telah disetujui dan
            tercatat pada sistem penjadwalan gedung SiPENA TA 2026/2027.
          </p>
        </div>
        <div className="rounded-[10px] border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs text-[#1E3A8A]">
          <p className="font-bold">Total Ditampilkan: {filtered.length} Kegiatan</p>
          <p className="text-slate-600">Diperbarui otomatis setelah pengesahan Dekanat</p>
        </div>
      </div>

      {/* Filters */}
      <Card className="mt-6">
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kegiatan, ORMAWA, gedung..."
              className="pl-9"
            />
          </div>
          <SelectField value={orgFilter} onChange={(e) => setOrgFilter(e.target.value)}>
            <option value="ALL">Semua Organisasi / UKM</option>
            {SAMPLE_ORGANIZATIONS.filter((o) => o.status === 'ACTIVE').map((org) => (
              <option key={org.id} value={org.shortName}>
                {org.shortName} — {org.name}
              </option>
            ))}
          </SelectField>
          <SelectField value={venueFilter} onChange={(e) => setVenueFilter(e.target.value)}>
            <option value="ALL">Semua Gedung &amp; Ruangan</option>
            {SAMPLE_VENUES.map((v) => (
              <option key={v.id} value={v.name}>
                {v.name}
              </option>
            ))}
            <option value="Daring (Google Meet)">Daring (Online)</option>
          </SelectField>
          <SelectField value={modeFilter} onChange={(e) => setModeFilter(e.target.value)}>
            <option value="ALL">Semua Mode Pelaksanaan</option>
            <option value="OFFLINE">Luring (Offline)</option>
            <option value="HYBRID">Hybrid</option>
            <option value="ONLINE">Daring (Online)</option>
          </SelectField>
        </CardContent>
      </Card>

      {/* Event Grid */}
      {filtered.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Tidak ada kegiatan ditemukan"
            description="Coba ubah kata kunci pencarian atau atur ulang filter organisasi, gedung, dan mode kegiatan."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setQuery('');
                  setOrgFilter('ALL');
                  setVenueFilter('ALL');
                  setModeFilter('ALL');
                }}
              >
                Reset Filter
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ev) => (
            <Card
              key={ev.id}
              className="flex flex-col justify-between transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <CardContent className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="primary">{ev.organizationShort}</Badge>
                  <StatusBadge status={ev.status} compact />
                </div>

                <h2 className="mt-3 text-base font-extrabold leading-snug text-slate-900">
                  {ev.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                  {ev.description}
                </p>

                <div className="mt-4 space-y-2 rounded-[10px] bg-slate-50 p-3 text-xs text-slate-700">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#1E3A8A]" />
                    <span className="font-semibold">{ev.eventDateLabel}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[#1E3A8A]" />
                    <span>{ev.eventTimeLabel}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {ev.eventMode === 'ONLINE' ? (
                      <Video className="h-3.5 w-3.5 shrink-0 text-[#1E3A8A]" />
                    ) : (
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1E3A8A]" />
                    )}
                    <span className="truncate">{ev.venueName}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Users className="h-3.5 w-3.5" />
                      Target {ev.targetParticipants} peserta
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      {ev.eventMode}
                    </Badge>
                  </div>
                </div>
              </CardContent>

              <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
                <span className="font-mono text-[11px] font-semibold text-slate-400">{ev.code}</span>
                <Button variant="ghost" size="sm" onClick={() => setSelectedEvent(ev)}>
                  Lihat Detail →
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
        <DialogContent className="max-w-xl">
          {selectedEvent && (
            <>
              <DialogHeader>
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <Badge variant="primary">{selectedEvent.organizationShort}</Badge>
                  <StatusBadge status={selectedEvent.status} compact />
                  <SlotStatusBadge status={selectedEvent.slotStatus} />
                </div>
                <DialogTitle>{selectedEvent.title}</DialogTitle>
                <DialogDescription>{selectedEvent.organizationName}</DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-sm">
                <p className="leading-relaxed text-slate-600">{selectedEvent.description}</p>

                <div className="grid gap-3 rounded-[10px] border border-slate-200 bg-slate-50 p-3.5 text-xs sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-[#1E3A8A]" />
                    <div>
                      <p className="text-slate-400">Tanggal &amp; Jam</p>
                      <p className="font-bold text-slate-900">
                        {selectedEvent.eventDateLabel} · {selectedEvent.eventTimeLabel}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-[#1E3A8A]" />
                    <div>
                      <p className="text-slate-400">Lokasi Gedung</p>
                      <p className="font-bold text-slate-900">{selectedEvent.venueName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#1E3A8A]" />
                    <div>
                      <p className="text-slate-400">Estimasi Peserta</p>
                      <p className="font-bold text-slate-900">
                        {selectedEvent.targetParticipants} Orang
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-[#1E3A8A]" />
                    <div>
                      <p className="text-slate-400">Mode Pelaksanaan</p>
                      <p className="font-bold text-slate-900">{selectedEvent.eventMode}</p>
                    </div>
                  </div>
                </div>

                {selectedEvent.rundown.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Ringkasan Susunan Acara
                    </p>
                    <div className="divide-y divide-slate-100 rounded-[10px] border border-slate-200">
                      {selectedEvent.rundown.map((item) => (
                        <div
                          key={`${item.time}-${item.activity}`}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                        >
                          <span className="font-mono font-semibold text-[#1E3A8A]">{item.time}</span>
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
