'use client';

import {
  CheckCircle2,
  Plus,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { useState } from 'react';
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
import { SAMPLE_ORGANIZATIONS } from '@/lib/sample-data';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { previewToastMessage } from '@/lib/utils';

type OrgItem = {
  id: string;
  name: string;
  shortName: string;
  email: string;
  pembina: string;
  submissionsCount: number;
  status: 'ACTIVE' | 'PENDING' | 'INACTIVE';
};

export default function MasterOrganizationsPage() {
  const [orgs, setOrgs] = useState<OrgItem[]>(SAMPLE_ORGANIZATIONS);
  const [tab, setTab] = useState<'ALL' | 'ACTIVE' | 'PENDING' | 'INACTIVE'>('ALL');
  const [assignOrg, setAssignOrg] = useState<OrgItem | null>(null);
  const [selectedPembina, setSelectedPembina] = useState(
    'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
  );
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newShort, setNewShort] = useState('');
  const [newEmail, setNewEmail] = useState('');

  const filtered = orgs.filter((o) => tab === 'ALL' || o.status === tab);

  const handleDelete = (org: OrgItem) => {
    if (org.submissionsCount > 0) {
      toast.error(SYSTEM_MESSAGES.MASTER_IN_USE);
      return;
    }
    setOrgs((prev) => prev.filter((o) => o.id !== org.id));
    toast.success(previewToastMessage(`Organisasi ${org.shortName} dihapus`));
  };

  const handleToggleActive = (org: OrgItem) => {
    const nextStatus = org.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setOrgs((prev) =>
      prev.map((o) => (o.id === org.id ? { ...o, status: nextStatus } : o)),
    );
    toast.info(
      previewToastMessage(
        `${org.shortName} diubah menjadi ${nextStatus === 'ACTIVE' ? 'Aktif' : 'Nonaktif'}`,
      ),
    );
  };

  const handleSaveAssign = () => {
    if (!assignOrg) return;
    setOrgs((prev) =>
      prev.map((o) =>
        o.id === assignOrg.id
          ? { ...o, pembina: selectedPembina, status: 'ACTIVE' }
          : o,
      ),
    );
    toast.success(
      previewToastMessage(
        `Dosen Pembina untuk ${assignOrg.shortName} ditetapkan (${selectedPembina})`,
      ),
    );
    setAssignOrg(null);
  };

  const handleAddOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newShort.trim()) {
      toast.error(SYSTEM_MESSAGES.REQUIRED_FIELD);
      return;
    }
    setOrgs((prev) => [
      ...prev,
      {
        id: `org-${Date.now()}`,
        name: newName,
        shortName: newShort.toUpperCase(),
        email: newEmail || `${newShort.toLowerCase()}@fasilkom.unsri.ac.id`,
        pembina: 'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
        submissionsCount: 0,
        status: 'ACTIVE',
      },
    ]);
    setNewName('');
    setNewShort('');
    setNewEmail('');
    setAddOpen(false);
    toast.success(previewToastMessage('Organisasi baru ditambahkan'));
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
                        onClick={() => setAssignOrg(org)}
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        {org.status === 'PENDING' ? 'Aktifkan & Pembina' : 'Pembina'}
                      </Button>
                      {org.status !== 'PENDING' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleActive(org)}
                        >
                          {org.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan'}
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        onClick={() => handleDelete(org)}
                        title="Hapus (TC-25: ditolak bila masih memiliki data pengajuan)"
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

      {/* Assign Pembina Dialog */}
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
              value={selectedPembina}
              onChange={(e) => setSelectedPembina(e.target.value)}
            >
              <option value="Gabriel Ekoputra Hartono Cahyadi, M.Kom.">
                Gabriel Ekoputra Hartono Cahyadi, M.Kom.
              </option>
              <option value="Ir. Pembina Organisasi II, M.T.">
                Ir. Pembina Organisasi II, M.T.
              </option>
              <option value="Dr. Pembina Kemahasiswaan III, M.Kom.">
                Dr. Pembina Kemahasiswaan III, M.Kom.
              </option>
            </SelectField>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignOrg(null)}>
              Batal
            </Button>
            <Button variant="primary" onClick={handleSaveAssign}>
              Simpan &amp; Aktifkan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Org Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#1E3A8A]" />
              Tambah Organisasi / UKM Baru
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddOrg} className="space-y-3.5">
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
                <Label>Email Organisasi</Label>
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
              <Button variant="primary" type="submit">
                Simpan Organisasi
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
