'use client';

import { AlertTriangle, Building2, CalendarDays, CheckCircle2, Info, Lock } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ConflictDialog } from '@/components/shared/dialogs';
import { SlotStatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Input, Label, SelectField } from '@/components/ui/input';
import {
  SAMPLE_VENUES,
  SAMPLE_VENUE_SLOTS,
  type SampleVenue,
  type SampleVenueSlot,
} from '@/lib/sample-data';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { cn } from '@/lib/utils';

const HOURS = Array.from({ length: 16 }, (_, i) => i + 6); // 06:00 .. 21:00

export interface SelectedSlotValue {
  date: string;
  venueId: string;
  venueName: string;
  startHour: number;
  endHour: number;
}

export function VenueSlotPicker({
  value,
  onChange,
  venues = SAMPLE_VENUES,
  slots = SAMPLE_VENUE_SLOTS,
  onConflictChange,
}: {
  value: SelectedSlotValue;
  onChange: (next: SelectedSlotValue) => void;
  venues?: SampleVenue[];
  slots?: SampleVenueSlot[];
  onConflictChange?: (conflict: SampleVenueSlot | null) => void;
}) {
  const [conflictSlot, setConflictSlot] = useState<SampleVenueSlot | null>(null);
  const [requestedLabel, setRequestedLabel] = useState('');

  const slotsForDate = useMemo(
    () => slots.filter((s) => s.date === value.date),
    [slots, value.date],
  );

  const findOccupyingSlot = (venueId: string, hour: number): SampleVenueSlot | undefined =>
    slotsForDate.find((s) => s.venueId === venueId && hour >= s.startHour && hour < s.endHour);

  // Real-time overlap check for the currently selected venue + [startHour, endHour) range
  const activeOverlap = useMemo(
    () =>
      slotsForDate.find(
        (s) =>
          s.venueId === value.venueId &&
          value.startHour < s.endHour &&
          value.endHour > s.startHour,
      ) ?? null,
    [slotsForDate, value.venueId, value.startHour, value.endHour],
  );

  useEffect(() => {
    onConflictChange?.(activeOverlap);
  }, [activeOverlap, onConflictChange]);

  const handleCellClick = (venueId: string, venueName: string, hour: number) => {
    const occupied = findOccupyingSlot(venueId, hour);
    if (occupied) {
      setRequestedLabel(
        `${String(hour).padStart(2, '0')}.00 – ${String(hour + 1).padStart(2, '0')}.00 WIB`,
      );
      setConflictSlot(occupied);
      return;
    }

    if (value.venueId === venueId && hour >= value.startHour && hour < value.startHour + 6) {
      const candidateEnd = hour + 1;
      const hasOverlap = Array.from(
        { length: candidateEnd - value.startHour },
        (_, i) => value.startHour + i,
      ).some((h) => Boolean(findOccupyingSlot(venueId, h)));

      if (!hasOverlap && candidateEnd > value.startHour) {
        onChange({ ...value, endHour: candidateEnd });
        return;
      }
    }

    const nextHourOccupied = Boolean(findOccupyingSlot(venueId, hour + 1));
    const endHour = nextHourOccupied || hour >= 21 ? hour + 1 : hour + 2;
    onChange({
      ...value,
      venueId,
      venueName,
      startHour: hour,
      endHour,
    });
  };

  const formatHour = (h: number) => `${String(h).padStart(2, '0')}.00`;

  return (
    <div className="space-y-4">
      {/* Controls & Date Row */}
      <div className="grid gap-3 rounded-[12px] border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="slot-date" required>
            Tanggal Pelaksanaan
          </Label>
          <Input
            id="slot-date"
            type="date"
            value={value.date}
            onChange={(e) => onChange({ ...value, date: e.target.value })}
          />
          <p className="text-[11px] text-slate-500">
            Slot terpakai (<span className="font-semibold">HOLD / CONFIRMED / BLOCK</span>) terkunci
            otomatis.
          </p>
        </div>

        <div className="space-y-1">
          <Label htmlFor="slot-venue" required>
            Gedung / Ruangan Terpilih
          </Label>
          <SelectField
            id="slot-venue"
            value={value.venueId}
            onChange={(e) => {
              const v = venues.find((item) => item.id === e.target.value);
              if (v) onChange({ ...value, venueId: v.id, venueName: v.name });
            }}
          >
            {venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} (Kap. {v.capacity})
              </option>
            ))}
          </SelectField>
        </div>

        <div className="space-y-1">
          <Label>Rentang Jam Pilihan</Label>
          <div className="flex items-center gap-2">
            <SelectField
              value={value.startHour}
              onChange={(e) => {
                const start = Number(e.target.value);
                onChange({
                  ...value,
                  startHour: start,
                  endHour: Math.max(start + 1, value.endHour),
                });
              }}
            >
              {HOURS.map((h) => (
                <option key={h} value={h}>
                  {formatHour(h)}
                </option>
              ))}
            </SelectField>
            <span className="text-xs font-bold text-slate-400">s/d</span>
            <SelectField
              value={value.endHour}
              onChange={(e) => onChange({ ...value, endHour: Number(e.target.value) })}
            >
              {HOURS.filter((h) => h >= value.startHour).map((h) => (
                <option key={h + 1} value={h + 1}>
                  {formatHour(h + 1)}
                </option>
              ))}
            </SelectField>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-slate-300 bg-white" />
          Tersedia (Klik untuk pilih)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded bg-[#1E3A8A]" />
          Pilihan Anda
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="bg-stripe-warning h-3.5 w-3.5 rounded border border-amber-400" />
          Terkunci HOLD (Sedang Ditelaah)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-red-400 bg-red-100" />
          Terkonfirmasi (CONFIRMED)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="bg-stripe-block h-3.5 w-3.5 rounded border border-slate-400" />
          Blokir Dekanat (BLOCK)
        </span>
      </div>

      {/* Desktop Matrix Grid */}
      <div className="hidden overflow-x-auto rounded-[12px] border border-slate-200 bg-white md:block">
        <table className="w-full min-w-[820px] border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="sticky left-0 z-10 w-56 border-r border-slate-200 bg-slate-50 px-3 py-2.5 text-left font-bold text-slate-700">
                Gedung / Ruangan
              </th>
              {HOURS.map((h) => (
                <th
                  key={h}
                  className="border-r border-slate-100 px-1 py-2 text-center font-mono text-[11px] font-semibold text-slate-500 last:border-r-0"
                >
                  {String(h).padStart(2, '0')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {venues.map((venue) => (
              <tr key={venue.id} className="hover:bg-slate-50/40">
                <td className="sticky left-0 z-10 border-r border-slate-200 bg-white px-3 py-2.5">
                  <p className="font-bold text-slate-900">{venue.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {venue.code} · Kap. {venue.capacity}
                  </p>
                </td>
                {HOURS.map((hour) => {
                  const occ = findOccupyingSlot(venue.id, hour);
                  const isSelected =
                    !occ &&
                    value.venueId === venue.id &&
                    hour >= value.startHour &&
                    hour < value.endHour;

                  return (
                    <td
                      key={hour}
                      className="border-r border-slate-100 p-0.5 text-center last:border-r-0"
                    >
                      <button
                        type="button"
                        onClick={() => handleCellClick(venue.id, venue.name, hour)}
                        title={
                          occ
                            ? `${occ.status}: ${occ.title} (${occ.organizationShort} · ${occ.timeLabel})`
                            : `Pilih ${venue.name} pukul ${formatHour(hour)} WIB`
                        }
                        className={cn(
                          'flex h-10 w-full items-center justify-center rounded-[5px] border text-[10px] font-bold transition-all',
                          !occ &&
                            !isSelected &&
                            'border-slate-200/80 bg-white text-transparent hover:border-[#1E3A8A] hover:bg-blue-50 hover:text-[#1E3A8A]',
                          isSelected && 'border-[#1E3A8A] bg-[#1E3A8A] text-white shadow-sm',
                          occ?.status === 'HOLD' &&
                            'bg-stripe-warning cursor-not-allowed border-amber-400 text-amber-950',
                          occ?.status === 'CONFIRMED' &&
                            'cursor-not-allowed border-red-300 bg-red-100 text-red-800',
                          occ?.status === 'BLOCK' &&
                            'bg-stripe-block cursor-not-allowed border-slate-400 text-slate-800',
                        )}
                      >
                        {occ ? <Lock className="h-3 w-3" /> : isSelected ? '✓' : '+'}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Occupied List View */}
      <div className="space-y-2 md:hidden">
        <p className="text-xs font-bold text-slate-700">
          Jadwal Terpakai pada {value.date} ({slotsForDate.length} slot terkunci):
        </p>
        {slotsForDate.length === 0 ? (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
            Seluruh gedung masih kosong pada tanggal ini.
          </p>
        ) : (
          slotsForDate.map((slot) => (
            <button
              key={slot.id}
              type="button"
              onClick={() => {
                setRequestedLabel(slot.timeLabel);
                setConflictSlot(slot);
              }}
              className="flex w-full items-center justify-between gap-2 rounded-[10px] border border-slate-200 bg-white p-3 text-left text-xs"
            >
              <div>
                <p className="font-bold text-slate-900">{slot.venueName}</p>
                <p className="text-slate-600">
                  {slot.timeLabel} · {slot.organizationShort}
                </p>
              </div>
              <SlotStatusBadge status={slot.status} />
            </button>
          ))
        )}
      </div>

      {/* Live Conflict OR Available Summary Banner (Fixes QA BUG-01!) */}
      {activeOverlap ? (
        <div className="flex flex-col justify-between gap-3 rounded-[12px] border border-red-300 bg-red-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div className="text-xs">
              <p className="font-extrabold text-red-900">{SYSTEM_MESSAGES.SCHEDULE_CONFLICT}</p>
              <p className="mt-0.5 text-red-800">
                Bentrok dengan <strong>{activeOverlap.title}</strong> ({activeOverlap.organizationShort} ·{' '}
                {activeOverlap.timeLabel} · status {activeOverlap.status}). Pilih gedung atau jam
                kosong lain.
              </p>
            </div>
          </div>
          <Badge variant="danger" className="shrink-0">
            Slot Bentrok
          </Badge>
        </div>
      ) : (
        <div className="flex flex-col justify-between gap-3 rounded-[12px] border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div className="text-xs">
              <p className="font-extrabold text-emerald-950">
                Slot Tersedia &amp; Siap Dikunci (HOLD)
              </p>
              <p className="mt-0.5 text-emerald-900">
                <Building2 className="mr-1 inline h-3.5 w-3.5" />
                <strong>{value.venueName}</strong> ·{' '}
                <CalendarDays className="mx-1 inline h-3.5 w-3.5" />
                {value.date} ·{' '}
                <strong>
                  {formatHour(value.startHour)} – {formatHour(value.endHour)} WIB
                </strong>
              </p>
            </div>
          </div>
          <Badge variant="success">Bebas Bentrok</Badge>
        </div>
      )}

      <p className="flex items-center gap-1.5 text-xs text-slate-500">
        <Info className="h-3.5 w-3.5 shrink-0 text-[#1E3A8A]" />
        Klik kotak jam kosong pada tabel untuk memilih rentang waktu ruangan secara otomatis tanpa
        bentrok.
      </p>

      {/* Conflict Modal */}
      {conflictSlot && (
        <ConflictDialog
          open={!!conflictSlot}
          onOpenChange={(open) => !open && setConflictSlot(null)}
          venueName={conflictSlot.venueName}
          requestedTime={`${value.date} · ${requestedLabel}`}
          conflictTitle={conflictSlot.title}
          conflictOrg={conflictSlot.organizationShort}
          conflictTime={conflictSlot.timeLabel}
        />
      )}
    </div>
  );
}
