'use client';

import Link from 'next/link';
import {
  Ban,
  Building2,
  CalendarDays,
  Clock,
  FilePlus2,
  Loader2,
  Lock,
  Unlock,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/components/providers/auth-provider';
import { PageHeader } from '@/components/shared/page-header';
import { SlotStatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, Label, SelectField, Textarea } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { VenueSlotPicker, type SelectedSlotValue } from '@/features/schedule/venue-slot-picker';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { cn } from '@/lib/utils';
import type { VenueItem, VenueSlotItem } from '@/types/sipena';

const DAYS_OF_WEEK = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function buildMonthCells(year: number, monthIndex: number) {
  const firstDay = new Date(year, monthIndex, 1).getDay(); // 0=Sun..6=Sat
  const leadingEmpty = firstDay === 0 ? 6 : firstDay - 1; // Mon-first
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();
  const cells: Array<{ day: number | null; dateStr?: string }> = [];
  for (let i = 0; i < leadingEmpty; i++) cells.push({ day: null });
  for (let d = 1; d <= totalDays; d++) {
    cells.push({
      day: d,
      dateStr: `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
    });
  }
  while (cells.length % 7 !== 0) cells.push({ day: null });
  return cells;
}

export default function CalendarPage() {
  const { role } = useAuth();
  const [venueFilter, setVenueFilter] = useState('ALL');
  const [venues, setVenues] = useState<VenueItem[]>([]);
  const [slots, setSlots] = useState<VenueSlotItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthCursor, setMonthCursor] = useState({ year: 2026, month: 11 }); // Dec 2026
  const [selectedDay, setSelectedDay] = useState<string>('2026-12-18');
  const [blockOpen, setBlockOpen] = useState(false);
  const [savingBlock, setSavingBlock] = useState(false);

  const [blockVenueId, setBlockVenueId] = useState('');
  const [blockDate, setBlockDate] = useState('2026-12-22');
  const [blockStart, setBlockStart] = useState('08');
  const [blockEnd, setBlockEnd] = useState('16');
  const [blockReason, setBlockReason] = useState('');

  const [pickerVal, setPickerVal] = useState<SelectedSlotValue>({
    date: '2026-12-18',
    venueId: '',
    venueName: '',
    startHour: 14,
    endHour: 16,
  });

  const loadCalendar = useCallback(async () => {
    try {
      const res = await fetch('/api/calendar', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return;
      if (Array.isArray(data.venues) && data.venues.length > 0) {
        setVenues(data.venues);
        setBlockVenueId((prev) => prev || data.venues[0].id);
        setPickerVal((prev) =>
          prev.venueId
            ? prev
            : { ...prev, venueId: data.venues[0].id, venueName: data.venues[0].name },
        );
      }
      if (Array.isArray(data.slots)) {
        setSlots(
          data.slots.map(
            (s: {
              id: string;
              venueId: string;
              venueName: string;
              startAt: string;
              endAt: string;
              slotType: 'HOLD' | 'CONFIRMED' | 'BLOCK' | 'RELEASED';
              title: string;
              reason?: string | null;
              organizationShort: string;
              submissionId: string | null;
            }) => {
              const start = new Date(s.startAt);
              const end = new Date(s.endAt);
              const date = start.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
              const startHour = Number(
                start.toLocaleTimeString('en-GB', {
                  hour: '2-digit',
                  hour12: false,
                  timeZone: 'Asia/Jakarta',
                }),
              );
              const endHour = Number(
                end.toLocaleTimeString('en-GB', {
                  hour: '2-digit',
                  hour12: false,
                  timeZone: 'Asia/Jakarta',
                }),
              );
              return {
                id: s.id,
                venueId: s.venueId,
                venueName: s.venueName,
                date,
                startHour,
                endHour,
                timeLabel: `${String(startHour).padStart(2, '0')}.00 - ${String(endHour).padStart(2, '0')}.00 WIB`,
                status: s.slotType,
                title: s.title,
                reason: s.reason,
                organizationShort: s.organizationShort,
                submissionId: s.submissionId ?? undefined,
              };
            },
          ),
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCalendar();
  }, [loadCalendar]);

  const monthCells = useMemo(
    () => buildMonthCells(monthCursor.year, monthCursor.month),
    [monthCursor],
  );
  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(
        new Date(monthCursor.year, monthCursor.month, 1),
      ),
    [monthCursor],
  );

  const filteredSlots = useMemo(
    () => slots.filter((s) => venueFilter === 'ALL' || s.venueId === venueFilter),
    [slots, venueFilter],
  );

  const selectedDaySlots = useMemo(
    () => filteredSlots.filter((s) => s.date === selectedDay),
    [filteredSlots, selectedDay],
  );

  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const startH = Number(blockStart);
    const endH = Number(blockEnd);

    if (endH <= startH) {
      toast.error('Jam selesai harus lebih besar dari jam mulai');
      return;
    }
    if (!blockReason.trim()) {
      toast.error('Alasan blokir Dekanat wajib diisi');
      return;
    }
    const venue = venues.find((v) => v.id === blockVenueId);
    if (!venue) {
      toast.error('Pilih gedung terlebih dahulu');
      return;
    }

    setSavingBlock(true);
    try {
      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          venueId: venue.id,
          date: blockDate,
          startTime: `${blockStart}:00`,
          endTime: `${blockEnd}:00`,
          title: `Blokir Dekanat: ${blockReason.trim()}`,
          reason: blockReason.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? SYSTEM_MESSAGES.SCHEDULE_CONFLICT);
        return;
      }
      await loadCalendar();
      setSelectedDay(blockDate);
      setBlockReason('');
      setBlockOpen(false);
      toast.success(`Gedung ${venue.name} berhasil diblokir pada ${blockDate}`);
    } catch {
      toast.error('Gagal terhubung ke server');
    } finally {
      setSavingBlock(false);
    }
  };

  const handleUnblockSlot = async (slotId: string) => {
    try {
      const res = await fetch(`/api/calendar?id=${encodeURIComponent(slotId)}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? 'Gagal membuka blokir gedung');
        return;
      }
      setSlots((prev) => prev.filter((s) => s.id !== slotId));
      toast.success('Blokir gedung berhasil dibuka kembali');
    } catch {
      toast.error('Gagal terhubung ke server');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kalender Jadwal Gedung Fasilkom"
        description="Pantau status pemakaian ruangan real-time (HOLD, CONFIRMED, dan BLOCK) untuk mencegah bentrok antar ORMAWA/UKM."
        actions={
          <>
            {role === 'DEKANAT' && (
              <Button variant="danger-outline" onClick={() => setBlockOpen(true)}>
                <Ban className="h-4 w-4" />
                Blokir Gedung (BLOCK)
              </Button>
            )}
            {role === 'ORMAWA' && (
              <Button variant="primary" asChild>
                <Link href="/pengajuan/baru">
                  <FilePlus2 className="h-4 w-4" />
                  Ajukan Event Baru
                </Link>
              </Button>
            )}
          </>
        }
      />

      <Card>
        <CardContent className="flex flex-col justify-between gap-3 p-4 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-emerald-600" />
              CONFIRMED (Sah Dekanat)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-amber-500" />
              HOLD (Sedang Ditelaah)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-slate-600" />
              BLOCK (Blokir Dekanat)
            </span>
          </div>

          <div className="w-full md:w-72">
            <SelectField value={venueFilter} onChange={(e) => setVenueFilter(e.target.value)}>
              <option value="ALL">Semua Gedung Fasilkom ({venues.length})</option>
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </SelectField>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-14 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#1E3A8A]" />
          <span className="text-sm font-medium">Memuat jadwal gedung...</span>
        </div>
      ) : (
        <Tabs defaultValue="bulan">
          <TabsList>
            <TabsTrigger value="bulan">Tampilan Bulan ({monthLabel})</TabsTrigger>
            <TabsTrigger value="grid">Tampilan Matrix Jam Anti-Bentrok</TabsTrigger>
          </TabsList>

          <TabsContent value="bulan">
            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-8">
                <CardHeader className="flex-row items-center justify-between space-y-0 border-b border-slate-100 pb-4">
                  <CardTitle className="flex items-center gap-2 capitalize">
                    <CalendarDays className="h-5 w-5 text-[#1E3A8A]" />
                    {monthLabel}
                  </CardTitle>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setMonthCursor((prev) =>
                          prev.month === 0
                            ? { year: prev.year - 1, month: 11 }
                            : { year: prev.year, month: prev.month - 1 },
                        )
                      }
                    >
                      ←
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setMonthCursor((prev) =>
                          prev.month === 11
                            ? { year: prev.year + 1, month: 0 }
                            : { year: prev.year, month: prev.month + 1 },
                        )
                      }
                    >
                      →
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-slate-400">
                    {DAYS_OF_WEEK.map((d) => (
                      <div key={d} className="py-1.5">
                        {d}
                      </div>
                    ))}
                  </div>
                  <div className="mt-1 grid grid-cols-7 gap-1.5">
                    {monthCells.map((cell, idx) => {
                      if (!cell.day || !cell.dateStr) {
                        return <div key={idx} className="min-h-[76px] rounded-lg bg-slate-50/50" />;
                      }
                      const daySlots = filteredSlots.filter((s) => s.date === cell.dateStr);
                      const isSelected = selectedDay === cell.dateStr;

                      return (
                        <button
                          key={cell.dateStr}
                          type="button"
                          onClick={() => setSelectedDay(cell.dateStr!)}
                          className={cn(
                            'flex min-h-[76px] flex-col items-start rounded-[10px] border p-1.5 text-left transition-all',
                            isSelected
                              ? 'border-[#1E3A8A] bg-blue-50/70 ring-2 ring-[#1E3A8A]/15'
                              : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50',
                          )}
                        >
                          <span
                            className={cn(
                              'text-xs font-bold',
                              isSelected ? 'text-[#1E3A8A]' : 'text-slate-700',
                            )}
                          >
                            {cell.day}
                          </span>
                          <div className="mt-1 flex w-full flex-col gap-0.5">
                            {daySlots.slice(0, 2).map((slot) => (
                              <span
                                key={slot.id}
                                className={cn(
                                  'truncate rounded px-1 py-0.5 text-[10px] font-bold',
                                  slot.status === 'CONFIRMED' && 'bg-emerald-100 text-emerald-800',
                                  slot.status === 'HOLD' && 'bg-amber-100 text-amber-900',
                                  slot.status === 'BLOCK' && 'bg-slate-200 text-slate-800',
                                )}
                              >
                                {slot.organizationShort}
                              </span>
                            ))}
                            {daySlots.length > 2 && (
                              <span className="text-[10px] font-semibold text-[#1E3A8A]">
                                +{daySlots.length - 2} lagi
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-4">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Jadwal Tanggal {selectedDay}</CardTitle>
                    <Badge variant="primary">{selectedDaySlots.length} Slot</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {selectedDaySlots.length === 0 ? (
                    <div className="rounded-[10px] border border-dashed border-emerald-300 bg-emerald-50/40 p-6 text-center text-xs text-emerald-800">
                      <p className="font-bold">Seluruh gedung tersedia!</p>
                      <p className="mt-1 text-emerald-700">
                        Belum ada penguncian jadwal pada tanggal {selectedDay}.
                      </p>
                    </div>
                  ) : (
                    selectedDaySlots.map((slot) => (
                      <div
                        key={slot.id}
                        className="rounded-[10px] border border-slate-200 bg-slate-50/60 p-3.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="outline">{slot.organizationShort}</Badge>
                          <SlotStatusBadge status={slot.status} />
                        </div>
                        <p className="mt-2 font-bold text-slate-900">{slot.title}</p>
                        <div className="mt-2 space-y-1 text-slate-600">
                          <p className="flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5 text-[#1E3A8A]" />
                            {slot.venueName}
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#1E3A8A]" />
                            {slot.timeLabel}
                          </p>
                        </div>
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          {slot.submissionId ? (
                            <Link
                              href={
                                role === 'ORMAWA'
                                  ? `/pengajuan/${slot.submissionId}`
                                  : `/telaah/${slot.submissionId}`
                              }
                              className="inline-block font-bold text-[#1E3A8A] hover:underline"
                            >
                              Lihat Detail Pengajuan →
                            </Link>
                          ) : (
                            <span />
                          )}
                          {role === 'DEKANAT' && slot.status === 'BLOCK' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                              onClick={() => void handleUnblockSlot(slot.id)}
                            >
                              <Unlock className="h-3.5 w-3.5" />
                              Buka Blokir
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="grid">
            <Card>
              <CardContent className="p-5">
                <VenueSlotPicker
                  value={pickerVal}
                  onChange={setPickerVal}
                  venues={venues}
                  slots={slots}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      <Dialog open={blockOpen} onOpenChange={setBlockOpen}>
        <DialogContent>
          <DialogHeader>
            <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700">
              <Lock className="h-5 w-5" />
            </div>
            <DialogTitle>Blokir Jadwal Gedung (Status BLOCK)</DialogTitle>
            <DialogDescription>
              Slot yang diblokir Dekanat tidak dapat dipilih ORMAWA untuk pengajuan kegiatan baru.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={(e) => void handleAddBlock(e)} className="space-y-3.5">
            <div className="space-y-1">
              <Label required>Gedung / Ruangan</Label>
              <SelectField value={blockVenueId} onChange={(e) => setBlockVenueId(e.target.value)}>
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </SelectField>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <Label required>Tanggal</Label>
                <Input
                  type="date"
                  value={blockDate}
                  onChange={(e) => setBlockDate(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label required>Jam Mulai</Label>
                <SelectField value={blockStart} onChange={(e) => setBlockStart(e.target.value)}>
                  {['07', '08', '09', '10', '12', '13', '15', '17'].map((h) => (
                    <option key={h} value={h}>
                      {h}.00 WIB
                    </option>
                  ))}
                </SelectField>
              </div>
              <div className="space-y-1">
                <Label required>Jam Selesai</Label>
                <SelectField value={blockEnd} onChange={(e) => setBlockEnd(e.target.value)}>
                  {['08', '10', '12', '14', '16', '18', '20', '21'].map((h) => (
                    <option key={h} value={h}>
                      {h}.00 WIB
                    </option>
                  ))}
                </SelectField>
              </div>
            </div>
            <div className="space-y-1">
              <Label required>Alasan Blokir Dekanat</Label>
              <Textarea
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="Contoh: Rapat Senat & Pemeliharaan Sistem Audio Gedung"
                rows={2}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => setBlockOpen(false)}>
                Batal
              </Button>
              <Button variant="primary" type="submit" disabled={savingBlock}>
                {savingBlock && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan Blokir Gedung
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
