'use client';

import { Plus, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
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
import { Switch } from '@/components/ui/toggle-controls';
import { SAMPLE_ROLE_USERS, type SampleUser } from '@/lib/sample-data';
import { ROLE_LABELS, SYSTEM_MESSAGES, type UserRole } from '@/lib/status';
import { cn, previewToastMessage } from '@/lib/utils';

const INITIAL_USERS: SampleUser[] = [
  SAMPLE_ROLE_USERS.DEKANAT,
  SAMPLE_ROLE_USERS.PEMBINA,
  SAMPLE_ROLE_USERS.BEM,
  SAMPLE_ROLE_USERS.ORMAWA,
  {
    id: 'usr-ormawa-2',
    name: 'Muhammad Ihsan Hanif',
    email: 'hmif@fasilkom.unsri.ac.id',
    role: 'ORMAWA',
    organizationName: 'Himpunan Mahasiswa Informatika (HMIF)',
    organizationShort: 'HMIF',
    positionTitle: 'Ketua Umum HMIF',
    phone: '0821-7710-3321',
    hasSignatureSpecimen: false,
    isActive: true,
  },
];

export default function MasterUsersPage() {
  const [users, setUsers] = useState<SampleUser[]>(INITIAL_USERS);
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('PEMBINA');
  const [title, setTitle] = useState('');

  const filtered = users.filter((u) => roleFilter === 'ALL' || u.role === roleFilter);

  const handleToggle = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, isActive: !u.isActive } : u)),
    );
    toast.info(previewToastMessage('Status aktif pengguna diperbarui'));
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error(SYSTEM_MESSAGES.REQUIRED_FIELD);
      return;
    }
    setUsers((prev) => [
      ...prev,
      {
        id: `usr-${Date.now()}`,
        name,
        email,
        role,
        positionTitle: title || ROLE_LABELS[role].name,
        phone: '0812-0000-0000',
        hasSignatureSpecimen: false,
        isActive: true,
      },
    ]);
    setName('');
    setEmail('');
    setTitle('');
    setAddOpen(false);
    toast.success(previewToastMessage('Akun pengguna baru ditambahkan'));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Master Pengguna &amp; Peran"
        description="Kelola akun Dosen Pembina, BEM, Dekanat, serta status aktif perwakilan ORMAWA/UKM."
        actions={
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Tambah Pengguna
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {(['ALL', 'ORMAWA', 'PEMBINA', 'BEM', 'DEKANAT'] as const).map((r) => (
          <Button
            key={r}
            variant={roleFilter === r ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setRoleFilter(r)}
          >
            {r === 'ALL' ? `Semua (${users.length})` : ROLE_LABELS[r].name}
          </Button>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Nama &amp; Email</th>
                <th className="px-4 py-3.5">Peran</th>
                <th className="px-4 py-3.5">Jabatan / Organisasi</th>
                <th className="px-4 py-3.5">Spesimen TTD</th>
                <th className="px-4 py-3.5">Status Aktif</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <p className="font-bold text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={cn(
                        'inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold',
                        ROLE_LABELS[u.role].badgeClass,
                      )}
                    >
                      {ROLE_LABELS[u.role].name}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-600">
                    <p className="font-semibold text-slate-800">{u.positionTitle}</p>
                    {u.organizationShort && <p>{u.organizationName}</p>}
                  </td>
                  <td className="px-4 py-4">
                    {u.role === 'ORMAWA' ? (
                      <span className="text-xs text-slate-400">Tidak wajib</span>
                    ) : u.hasSignatureSpecimen ? (
                      <Badge variant="success">
                        <ShieldCheck className="h-3 w-3" /> Tersedia
                      </Badge>
                    ) : (
                      <Badge variant="warning">Belum diatur</Badge>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <Switch checked={u.isActive} onCheckedChange={() => handleToggle(u.id)} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      onClick={() => toast.error(SYSTEM_MESSAGES.MASTER_IN_USE)}
                      title="Hapus pengguna"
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
              <UserPlus className="h-5 w-5 text-[#1E3A8A]" />
              Tambah Akun Penelaah / Pengelola
            </DialogTitle>
            <DialogDescription>
              Buat akun baru untuk Dosen Pembina, pengurus BEM, atau staf Dekanat.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddUser} className="space-y-3.5">
            <div className="space-y-1">
              <Label required>Nama Lengkap &amp; Gelar</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Dr. Dosen Pembina, M.Kom."
              />
            </div>
            <div className="space-y-1">
              <Label required>Email Institusi</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@fasilkom.unsri.ac.id"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label required>Peran Sistem</Label>
                <SelectField value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
                  <option value="PEMBINA">Dosen Pembina</option>
                  <option value="BEM">BEM Fasilkom</option>
                  <option value="DEKANAT">Dekanat Fasilkom</option>
                  <option value="ORMAWA">Organisasi / UKM</option>
                </SelectField>
              </div>
              <div className="space-y-1">
                <Label>Jabatan</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Dosen Pembina Prodi IF"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => setAddOpen(false)}>
                Batal
              </Button>
              <Button variant="primary" type="submit">
                Buat Akun
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
