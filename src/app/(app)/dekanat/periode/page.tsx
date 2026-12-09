'use client';

import { CalendarRange, CheckCircle2, Loader2, Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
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
  startDate: string;
  endDate: string;
  isActive: boolean;
  _count?: { submissions: number };
}

export default function DekanatPeriodsPage() {
  const [periods, setPeriods] = useState<PeriodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('2027-08-01');
  const [endDate, setEndDate] = useState('2027-12-31');

  const loadPeriods = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/periods', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.periods)) {
        setPeriods(data.periods);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPeriods();
  }, [loadPeriods]);

  const handleToggle = async (period: PeriodItem) => {
    const nextActive = !period.isActive;
    const res = await fetch('/api/admin/periods', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: period.id, isActive: nextActive }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast.error(data.error ?? 'Gagal mengubah status periode');
      return;
    }
    await loadPeriods();
    toast.success('Status buka/tutup periode diperbarui');
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error(SYSTEM_MESSAGES.REQUIRED_FIELD);
      return;
    }
    if (endDate <= startDate) {
      toast.error('Tanggal berakhir harus setelah tanggal mulai');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/periods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          startDate,
          endDate,
          isActive: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? 'Gagal menambahkan periode baru');
        return;
      }
      await loadPeriods();
      setName('');
      setAddOpen(false);
      toast.success('Periode pengajuan baru berhasil ditambahkan');
    } finally {
      setSaving(false);
    }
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

      {loading ? (
        <div className="flex items-center justify-center py-14 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#1E3A8A]" />
          <span className="text-sm font-medium">Memuat daftar periode...</span>
        </div>
      ) : (
        <div className="space-y-3">
          {periods.map((p) => (
            <Card key={p.id} className={p.isActive ? 'border-emerald-200/80' : undefined}>
              <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={p.isActive ? 'success' : 'default'}>
                      {p.isActive ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" /> Dibuka (Aktif)
                        </>
                      ) : (
                        'Ditutup'
                      )}
                    </Badge>
                  </div>
                  <h2 className="text-base font-extrabold text-slate-900">{p.name}</h2>
                  <p className="text-xs text-slate-500">
                    Rentang:{' '}
                    <strong className="font-mono text-slate-700">
                      {p.startDate.slice(0, 10)}
                    </strong>{' '}
                    s/d{' '}
                    <strong className="font-mono text-slate-700">{p.endDate.slice(0, 10)}</strong> ·{' '}
                    {p._count?.submissions ?? 0} pengajuan tercatat
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-600">
                    {p.isActive ? 'Periode Aktif' : 'Tertutup'}
                  </span>
                  <Switch checked={p.isActive} onCheckedChange={() => void handleToggle(p)} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarRange className="h-5 w-5 text-[#1E3A8A]" />
              Tambah Periode Pengajuan Baru
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleAdd(e)} className="space-y-3.5">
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
              <Button variant="primary" type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan Periode
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
