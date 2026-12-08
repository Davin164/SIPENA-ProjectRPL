'use client';

import { Building2, Plus, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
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
import { Input, Label } from '@/components/ui/input';
import { Switch } from '@/components/ui/toggle-controls';
import { SAMPLE_VENUES, type SampleVenue } from '@/lib/sample-data';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { previewToastMessage } from '@/lib/utils';

export default function MasterVenuesPage() {
  const [venues, setVenues] = useState<SampleVenue[]>(SAMPLE_VENUES);
  const [addOpen, setAddOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [building, setBuilding] = useState('');
  const [capacity, setCapacity] = useState('100');

  const handleToggle = (id: string) => {
    setVenues((prev) => prev.map((v) => (v.id === id ? { ...v, isActive: !v.isActive } : v)));
    toast.info(previewToastMessage('Status ketersediaan gedung diperbarui'));
  };

  const handleDelete = (venue: SampleVenue) => {
    if (venue.activeBookingsCount > 0) {
      toast.error(SYSTEM_MESSAGES.MASTER_IN_USE);
      return;
    }
    setVenues((prev) => prev.filter((v) => v.id !== venue.id));
    toast.success(previewToastMessage(`Gedung ${venue.name} dihapus`));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) {
      toast.error(SYSTEM_MESSAGES.REQUIRED_FIELD);
      return;
    }
    setVenues((prev) => [
      ...prev,
      {
        id: `ven-${Date.now()}`,
        code: code.toUpperCase(),
        name,
        building: building || 'Gedung Fasilkom Unsri',
        capacity: Number(capacity) || 80,
        isActive: true,
        activeBookingsCount: 0,
      },
    ]);
    setCode('');
    setName('');
    setBuilding('');
    setAddOpen(false);
    toast.success(previewToastMessage('Gedung / ruangan baru ditambahkan'));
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
                  <td className="px-4 py-4 text-xs text-slate-600">{v.building}</td>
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
                    <Switch checked={v.isActive} onCheckedChange={() => handleToggle(v.id)} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      onClick={() => handleDelete(v)}
                      title="Hapus gedung (TC-25: ditolak bila masih memiliki jadwal aktif)"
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

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#1E3A8A]" />
              Tambah Gedung / Ruangan Baru
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-3.5">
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
                <Label>Lokasi Bangunan</Label>
                <Input
                  value={building}
                  onChange={(e) => setBuilding(e.target.value)}
                  placeholder="Gedung Fasilkom Kampus Bukit"
                />
              </div>
              <div className="space-y-1">
                <Label required>Kapasitas</Label>
                <Input
                  type="number"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => setAddOpen(false)}>
                Batal
              </Button>
              <Button variant="primary" type="submit">
                Simpan Gedung
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
