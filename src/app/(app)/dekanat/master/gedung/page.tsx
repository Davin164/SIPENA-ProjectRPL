'use client';

import { Building2, Loader2, Plus, Trash2, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, Label, SelectField } from '@/components/ui/input';
import { Switch } from '@/components/ui/toggle-controls';
import { SYSTEM_MESSAGES } from '@/lib/status';
import type { VenueItem } from '@/types/sipena';

export default function MasterVenuesPage() {
  const [venues, setVenues] = useState<VenueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [building, setBuilding] = useState('');
  const [campusArea, setCampusArea] = useState<'Bukit' | 'Indralaya' | 'Daring'>('Bukit');
  const [capacity, setCapacity] = useState('100');

  const loadVenues = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/venues', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.venues)) {
        setVenues(data.venues);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadVenues();
  }, [loadVenues]);

  const handleToggle = async (venue: VenueItem) => {
    const nextActive = !venue.isActive;
    const res = await fetch('/api/admin/venues', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: venue.id, isActive: nextActive }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast.error(data.error ?? 'Gagal memperbarui status gedung');
      return;
    }
    setVenues((prev) => prev.map((v) => (v.id === venue.id ? { ...v, isActive: nextActive } : v)));
    toast.success('Status ketersediaan gedung diperbarui');
  };

  const handleDelete = async (venue: VenueItem) => {
    const res = await fetch(`/api/admin/venues?id=${encodeURIComponent(venue.id)}`, {
      method: 'DELETE',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast.error(data.error ?? SYSTEM_MESSAGES.MASTER_IN_USE);
      return;
    }
    setVenues((prev) => prev.filter((v) => v.id !== venue.id));
    toast.success(`Gedung ${venue.name} berhasil dihapus`);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) {
      toast.error(SYSTEM_MESSAGES.REQUIRED_FIELD);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/venues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          name: name.trim(),
          building: building.trim() || 'Gedung Fasilkom Unsri',
          campusArea,
          capacity: Number(capacity) || 80,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? 'Gagal menambahkan gedung baru');
        return;
      }
      await loadVenues();
      setCode('');
      setName('');
      setBuilding('');
      setCapacity('100');
      setAddOpen(false);
      toast.success('Gedung / ruangan baru berhasil ditambahkan');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Master Gedung &amp; Ruangan"
        description="Daftar fasilitas gedung Fasilkom Unsri yang dipantau oleh sistem penguncian slot anti-bentrok."
        actions={
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Tambah Gedung
          </Button>
        }
      />

      {loading ? (
        <div className="flex items-center justify-center py-14 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#1E3A8A]" />
          <span className="text-sm font-medium">Memuat data gedung...</span>
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Kode &amp; Nama Gedung</th>
                  <th className="px-4 py-3.5">Lokasi Bangunan</th>
                  <th className="px-4 py-3.5">Kapasitas</th>
                  <th className="px-4 py-3.5">Jadwal Terkunci</th>
                  <th className="px-4 py-3.5">Aktif</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {venues.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <span className="font-mono text-xs font-bold text-[#1E3A8A]">{v.code}</span>
                      <p className="font-bold text-slate-900">{v.name}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600">
                      <p>{v.building}</p>
                      {v.campusArea && (
                        <span className="text-[11px] text-slate-400">Kampus {v.campusArea}</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-800">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        {v.capacity} orang
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={v.activeBookingsCount > 0 ? 'primary' : 'default'}>
                        {v.activeBookingsCount} slot aktif
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      <Switch checked={v.isActive} onCheckedChange={() => void handleToggle(v)} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        onClick={() => void handleDelete(v)}
                        title="Hapus gedung (ditolak bila masih memiliki jadwal/pengajuan)"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#1E3A8A]" />
              Tambah Gedung / Ruangan Baru
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleAdd(e)} className="space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <Label required>Kode</Label>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="R-SIDANG"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label required>Nama Ruangan / Gedung</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ruang Sidang Utama"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1 sm:col-span-2">
                <Label required>Lokasi Bangunan</Label>
                <Input
                  value={building}
                  onChange={(e) => setBuilding(e.target.value)}
                  placeholder="Gedung Fasilkom Kampus Bukit"
                />
              </div>
              <div className="space-y-1">
                <Label required>Area Kampus</Label>
                <SelectField
                  value={campusArea}
                  onChange={(e) =>
                    setCampusArea(e.target.value as 'Bukit' | 'Indralaya' | 'Daring')
                  }
                >
                  <option value="Bukit">Bukit</option>
                  <option value="Indralaya">Indralaya</option>
                  <option value="Daring">Daring</option>
                </SelectField>
              </div>
            </div>
            <div className="space-y-1">
              <Label required>Kapasitas Maksimal (Orang)</Label>
              <Input
                type="number"
                min={1}
                max={5000}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => setAddOpen(false)}>
                Batal
              </Button>
              <Button variant="primary" type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan Gedung
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
