'use client';

import { CheckCircle2, Loader2, Plus, Trash2, UserCheck, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, Label, SelectField } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SYSTEM_MESSAGES } from '@/lib/status';
import type { OrganizationItem } from '@/types/sipena';

interface PembinaOption {
  id: string;
  name: string;
  email: string;
}

export default function MasterOrganizationsPage() {
  const [orgs, setOrgs] = useState<OrganizationItem[]>([]);
  const [pembinas, setPembinas] = useState<PembinaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<'ALL' | 'ACTIVE' | 'PENDING' | 'INACTIVE'>('ALL');
  const [assignOrg, setAssignOrg] = useState<OrganizationItem | null>(null);
  const [selectedPembinaId, setSelectedPembinaId] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newShort, setNewShort] = useState('');
  const [newEmail, setNewEmail] = useState('');

  const loadOrganizations = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/organizations', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (Array.isArray(data.organizations)) setOrgs(data.organizations);
        if (Array.isArray(data.pembinas)) {
          setPembinas(data.pembinas);
          setSelectedPembinaId((prev) => prev || data.pembinas[0]?.id || '');
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrganizations();
  }, [loadOrganizations]);

  const filtered = orgs.filter((o) => tab === 'ALL' || o.status === tab);

  const handleDelete = async (org: OrganizationItem) => {
    const res = await fetch(`/api/admin/organizations?id=${encodeURIComponent(org.id)}`, {
      method: 'DELETE',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast.error(data.error ?? SYSTEM_MESSAGES.MASTER_IN_USE);
      return;
    }
    setOrgs((prev) => prev.filter((o) => o.id !== org.id));
    toast.success(`Organisasi ${org.shortName} berhasil dihapus`);
  };

  const handleToggleActive = async (org: OrganizationItem) => {
    const nextStatus = org.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const res = await fetch('/api/admin/organizations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: org.id, status: nextStatus }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast.error(data.error ?? 'Gagal mengubah status organisasi');
      return;
    }
    setOrgs((prev) => prev.map((o) => (o.id === org.id ? { ...o, status: nextStatus } : o)));
    toast.info(
      `${org.shortName} diubah menjadi ${nextStatus === 'ACTIVE' ? 'Aktif' : 'Nonaktif'}`,
    );
  };

  const handleSaveAssign = async () => {
    if (!assignOrg) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/organizations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: assignOrg.id,
          pembinaId: selectedPembinaId || null,
          status: 'ACTIVE',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? 'Gagal menetapkan Dosen Pembina');
        return;
      }
      await loadOrganizations();
      toast.success(`Dosen Pembina untuk ${assignOrg.shortName} berhasil diperbarui`);
      setAssignOrg(null);
    } finally {
      setSaving(false);
    }
  };

  const handleAddOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newShort.trim() || !newEmail.trim()) {
      toast.error(SYSTEM_MESSAGES.REQUIRED_FIELD);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          shortName: newShort.trim().toUpperCase(),
          email: newEmail.trim().toLowerCase(),
          pembinaId: selectedPembinaId || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? 'Gagal menambahkan organisasi');
        return;
      }
      await loadOrganizations();
      setNewName('');
      setNewShort('');
      setNewEmail('');
      setAddOpen(false);
      toast.success('Organisasi baru berhasil ditambahkan');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Master Organisasi / UKM"
        description="Kelola daftar ORMAWA/UKM Fasilkom resmi, status keaktifan periode, dan penetapan Dosen Pembina oleh Superadmin Kampus."
        actions={
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Tambah Organisasi
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList>
          <TabsTrigger value="ALL">Semua ({orgs.length})</TabsTrigger>
          <TabsTrigger value="ACTIVE">
            Aktif ({orgs.filter((o) => o.status === 'ACTIVE').length})
          </TabsTrigger>
          <TabsTrigger value="PENDING">
            Menunggu Aktivasi ({orgs.filter((o) => o.status === 'PENDING').length})
          </TabsTrigger>
          <TabsTrigger value="INACTIVE">
            Nonaktif ({orgs.filter((o) => o.status === 'INACTIVE').length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {loading ? (
        <div className="flex items-center justify-center py-14 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#1E3A8A]" />
          <span className="text-sm font-medium">Memuat data organisasi...</span>
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Organisasi / UKM</th>
                  <th className="px-4 py-3.5">Dosen Pembina</th>
                  <th className="px-4 py-3.5">Pengajuan</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((org) => (
                  <tr key={org.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Badge variant="primary">{org.shortName}</Badge>
                        <span className="font-bold text-slate-900">{org.name}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{org.email}</p>
                    </td>
                    <td className="px-4 py-4 text-xs font-medium text-slate-700">{org.pembina}</td>
                    <td className="px-4 py-4 text-xs font-bold text-slate-800">
                      {org.submissionsCount} berkas
                    </td>
                    <td className="px-4 py-4">
                      <Badge
                        variant={
                          org.status === 'ACTIVE'
                            ? 'success'
                            : org.status === 'PENDING'
                              ? 'warning'
                              : 'default'
                        }
                      >
                        {org.status === 'ACTIVE'
                          ? 'Aktif'
                          : org.status === 'PENDING'
                            ? 'Menunggu Aktivasi'
                            : 'Nonaktif'}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant={org.status === 'PENDING' ? 'primary' : 'outline'}
                          size="sm"
                          onClick={() => {
                            setAssignOrg(org);
                            setSelectedPembinaId(org.pembinaId ?? pembinas[0]?.id ?? '');
                          }}
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          {org.status === 'PENDING' ? 'Aktifkan & Pembina' : 'Pembina'}
                        </Button>
                        {org.status !== 'PENDING' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => void handleToggleActive(org)}
                          >
                            {org.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan'}
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          onClick={() => void handleDelete(org)}
                          title="Hapus organisasi (ditolak bila masih digunakan)"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Dialog open={!!assignOrg} onOpenChange={(o) => !o && setAssignOrg(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-[#1E3A8A]" />
              Tetapkan Dosen Pembina
            </DialogTitle>
            <DialogDescription>
              Pilih Dosen Pembina resmi untuk <strong>{assignOrg?.name}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label required>Dosen Pembina</Label>
            <SelectField
              value={selectedPembinaId}
              onChange={(e) => setSelectedPembinaId(e.target.value)}
            >
              <option value="">— Belum Ditugaskan —</option>
              {pembinas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.email})
                </option>
              ))}
            </SelectField>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignOrg(null)}>
              Batal
            </Button>
            <Button variant="primary" disabled={saving} onClick={() => void handleSaveAssign()}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Simpan &amp; Aktifkan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#1E3A8A]" />
              Tambah Organisasi / UKM Baru
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleAddOrg(e)} className="space-y-3.5">
            <div className="space-y-1">
              <Label required>Nama Lengkap Organisasi</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Contoh: UKM Riset & Karya Ilmiah"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label required>Singkatan</Label>
                <Input
                  value={newShort}
                  onChange={(e) => setNewShort(e.target.value)}
                  placeholder="RISET"
                />
              </div>
              <div className="space-y-1">
                <Label required>Email Organisasi</Label>
                <Input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="riset@fasilkom.unsri.ac.id"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => setAddOpen(false)}>
                Batal
              </Button>
              <Button variant="primary" type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan Organisasi
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
