'use client';

import { CalendarRange, CheckCircle2, Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { Switch } from '@/components/ui/toggle-controls';
import { SYSTEM_MESSAGES } from '@/lib/status';

interface PeriodItem {
  id: string;
  name: string;
  academicYear: string;
  startDate: string;
  endDate: string;
  isOpen: boolean;
  submissionsCount: number;
}

const INITIAL_PERIODS: PeriodItem[] = [
  {
    id: 'per-1',
    name: 'Periode Pengajuan Semester Ganjil 2026/2027',
    academicYear: '2026/2027',
    startDate: '2026-08-01',
    endDate: '2026-12-31',
    isOpen: true,
    submissionsCount: 38,
  },
  {
    id: 'per-2',
    name: 'Periode Pengajuan Semester Genap 2026/2027',
    academicYear: '2026/2027',
    startDate: '2027-01-10',
    endDate: '2027-06-30',
    isOpen: true,
    submissionsCount: 9,
  },
  {
    id: 'per-3',
    name: 'Periode Pengajuan Akhir Tahun 2025/2026 (Arsip)',
    academicYear: '2025/2026',
    startDate: '2026-01-05',
    endDate: '2026-06-30',
    isOpen: false,
    submissionsCount: 52,
  },
];

export default function DekanatPeriodsPage() {
  const [periods, setPeriods] = useState<PeriodItem[]>(INITIAL_PERIODS);
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('2027-08-01');
  const [endDate, setEndDate] = useState('2027-12-31');

  const handleToggle = (id: string) => {
    setPeriods((prev) => prev.map((p) => (p.id === id ? { ...p, isOpen: !p.isOpen } : p)));
    toast.success('Status buka/tutup periode diperbarui');
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error(SYSTEM_MESSAGES.REQUIRED_FIELD);
      return;
    }
    if (endDate <= startDate) {
      toast.error('Tanggal berakhir harus setelah tanggal mulai');
      return;
    }
    setPeriods((prev) => [
      {
        id: `per-${Date.now()}`,
        name,
        academicYear: '2027/2028',
        startDate,
        endDate,
        isOpen: true,
        submissionsCount: 0,
      },
      ...prev,
    ]);
    setName('');
    setAddOpen(false);
    toast.success('Periode pengajuan baru berhasil ditambahkan');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Periode Pengajuan Kegiatan"
        description="Atur rentang tanggal pengajuan resmi ORMAWA/UKM. Pengajuan di luar periode aktif akan ditolak otomatis."
        actions={
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Tambah Periode
          </Button>
        }
      />

      <div className="space-y-3">
        {periods.map((p) => (
          <Card key={p.id} className={p.isOpen ? 'border-emerald-200/80' : undefined}>
            <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={p.isOpen ? 'success' : 'default'}>
                    {p.isOpen ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" /> Dibuka
                      </>
                    ) : (
                      'Ditutup'
                    )}
                  </Badge>
                  <Badge variant="outline">TA {p.academicYear}</Badge>
                </div>
                <h2 className="text-base font-extrabold text-slate-900">{p.name}</h2>
                <p className="text-xs text-slate-500">
                  Rentang: <strong className="font-mono text-slate-700">{p.startDate}</strong> s/d{' '}
                  <strong className="font-mono text-slate-700">{p.endDate}</strong> ·{' '}
                  {p.submissionsCount} pengajuan tercatat
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-600">
                  {p.isOpen ? 'Buka Pengajuan' : 'Tertutup'}
                </span>
                <Switch checked={p.isOpen} onCheckedChange={() => handleToggle(p.id)} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarRange className="h-5 w-5 text-[#1E3A8A]" />
              Tambah Periode Pengajuan Baru
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-3.5">
            <div className="space-y-1">
              <Label required>Nama Periode</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Periode Pengajuan Semester Ganjil 2027/2028"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label required>Tanggal Mulai</Label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label required>Tanggal Berakhir</Label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => setAddOpen(false)}>
                Batal
              </Button>
              <Button variant="primary" type="submit">
                Simpan Periode
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
