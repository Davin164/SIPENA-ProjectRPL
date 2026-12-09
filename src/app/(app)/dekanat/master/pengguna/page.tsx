'use client';

import { LockKeyhole, Plus, RefreshCw, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useRolePreview } from '@/components/providers/role-preview-provider';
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
import { SAMPLE_ORGANIZATIONS, SAMPLE_ROLE_USERS, type SampleUser } from '@/lib/sample-data';
import { ROLE_LABELS, SYSTEM_MESSAGES, type UserRole } from '@/lib/status';
import { cn } from '@/lib/utils';

const MAX_ACCOUNTS_PER_ORMAWA = 5;

const INITIAL_USERS: SampleUser[] = [
  SAMPLE_ROLE_USERS.DEKANAT,
  SAMPLE_ROLE_USERS.PEMBINA,
  SAMPLE_ROLE_USERS.BEM,
  SAMPLE_ROLE_USERS.ORMAWA,
  {
    id: 'usr-ormawa-himsi-2',
    name: 'Allysa Aqilah Putri',
    email: 'sekretaris.himsi@fasilkom.unsri.ac.id',
    role: 'ORMAWA',
    organizationName: 'Himpunan Mahasiswa Sistem Informasi (HIMSI)',
    organizationShort: 'HIMSI',
    positionTitle: 'Sekretaris Umum HIMSI (2026/2027)',
    phone: '0812-7890-2211',
    hasSignatureSpecimen: false,
    isActive: true,
  },
  {
    id: 'usr-ormawa-himsi-3',
    name: 'Elda Mutiara',
    email: 'bendahara.himsi@fasilkom.unsri.ac.id',
    role: 'ORMAWA',
    organizationName: 'Himpunan Mahasiswa Sistem Informasi (HIMSI)',
    organizationShort: 'HIMSI',
    positionTitle: 'Bendahara Umum HIMSI (2026/2027)',
    phone: '0813-6620-9044',
    hasSignatureSpecimen: false,
    isActive: true,
  },
  {
    id: 'usr-ormawa-2',
    name: 'Muhammad Ihsan Hanif',
    email: 'hmif@fasilkom.unsri.ac.id',
    role: 'ORMAWA',
    organizationName: 'Himpunan Mahasiswa Informatika (HMIF)',
    organizationShort: 'HMIF',
    positionTitle: 'Ketua Umum HMIF (2026/2027)',
    phone: '0821-7710-3321',
    hasSignatureSpecimen: false,
    isActive: true,
  },
];

export default function MasterUsersPage() {
  const { backendConfigured, isAuthenticated } = useRolePreview();
  const [users, setUsers] = useState<SampleUser[]>(INITIAL_USERS);
  const [orgs, setOrgs] = useState<Array<{ id: string; name: string; shortName: string }>>(
    SAMPLE_ORGANIZATIONS.filter((o) => o.status === 'ACTIVE').map((o) => ({
      id: o.id,
      name: o.name,
      shortName: o.shortName,
    })),
  );
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('[SET-STRONG-PRIVATE-SEED-PASSWORD]');
  const [role, setRole] = useState<UserRole>('ORMAWA');
  const [orgShort, setOrgShort] = useState('HIMSI');
  const [title, setTitle] = useState('');

  useEffect(() => {
    if (!backendConfigured || !isAuthenticated) return;
    fetch('/api/admin/users')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.users)) setUsers(data.users);
        if (Array.isArray(data?.organizations) && data.organizations.length > 0) {
          setOrgs(data.organizations);
          setOrgShort(data.organizations[0].shortName);
        }
      })
      .catch(() => undefined);
  }, [backendConfigured, isAuthenticated]);

  const filtered = users.filter((u) => roleFilter === 'ALL' || u.role === roleFilter);

  const countActiveByOrg = (short: string) =>
    users.filter((u) => u.role === 'ORMAWA' && u.organizationShort === short && u.isActive).length;

  const selectedOrgActiveCount = countActiveByOrg(orgShort);
  const orgSummaries = orgs.map((o) => ({
    shortName: o.shortName,
    name: o.name,
    activeCount: countActiveByOrg(o.shortName),
  }));

  const handleToggle = async (id: string) => {
    const target = users.find((u) => u.id === id);
    if (!target) return;
    const nextActive = !target.isActive;
    if (
      nextActive &&
      target.role === 'ORMAWA' &&
      target.organizationShort &&
      countActiveByOrg(target.organizationShort) >= MAX_ACCOUNTS_PER_ORMAWA
    ) {
      toast.error(
        `Kuota maksimal ${MAX_ACCOUNTS_PER_ORMAWA} akun aktif untuk ${target.organizationShort} sudah penuh. Nonaktifkan akun pengurus lain terlebih dahulu.`,
      );
      return;
    }

    if (backendConfigured && isAuthenticated) {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive: nextActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? 'Gagal memperbarui status pengguna');
        return;
      }
    }

    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, isActive: nextActive } : u)));
    toast.success('Status aktif pengguna berhasil diperbarui');
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error(SYSTEM_MESSAGES.REQUIRED_FIELD);
      return;
    }

    if (role === 'ORMAWA' && selectedOrgActiveCount >= MAX_ACCOUNTS_PER_ORMAWA) {
      toast.error(
        `Kuota maksimal ${MAX_ACCOUNTS_PER_ORMAWA} akun aktif untuk ${orgShort} pada periode ini sudah penuh. Nonaktifkan akun pengurus periode sebelumnya terlebih dahulu.`,
      );
      return;
    }

    const matchedOrg = orgs.find((o) => o.shortName === orgShort);

    if (backendConfigured && isAuthenticated) {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          organizationId: role === 'ORMAWA' ? matchedOrg?.id : null,
          positionTitle:
            title.trim() ||
            (role === 'ORMAWA' ? `Pengurus Inti ${orgShort} (2026/2027)` : ROLE_LABELS[role].name),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? 'Gagal membuat akun pengguna');
        return;
      }
      if (data.user) setUsers((prev) => [data.user, ...prev]);
    } else {
      setUsers((prev) => [
        ...prev,
        {
          id: `usr-${Date.now()}`,
          name: name.trim(),
          email: email.trim(),
          role,
          organizationName: role === 'ORMAWA' ? matchedOrg?.name : undefined,
          organizationShort: role === 'ORMAWA' ? orgShort : undefined,
          positionTitle:
            title.trim() ||
            (role === 'ORMAWA' ? `Pengurus Inti ${orgShort} (2026/2027)` : ROLE_LABELS[role].name),
          phone: '0812-0000-0000',
          hasSignatureSpecimen: role !== 'ORMAWA',
          isActive: true,
        },
      ]);
    }

    setName('');
    setEmail('');
    setTitle('');
    setAddOpen(false);
    toast.success(
      role === 'ORMAWA'
        ? `Akun pengurus ${orgShort} berhasil diterbitkan oleh Superadmin Kampus`
        : 'Akun pengguna baru berhasil diterbitkan',
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Master Pengguna &amp; Peran (Superadmin Kampus)"
        description="Registrasi publik ditutup. Seluruh akun pengurus ORMAWA/UKM (maks. 5 akun per organisasi/periode), Dosen Pembina, BEM, dan Dekanat dikelola serta dirotasi tiap tahun oleh Superadmin Kampus."
        actions={
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Tambah Akun Pengguna
          </Button>
        }
      />

      {/* Superadmin Privacy & 5-Account Quota Policy Bar */}
      <div className="rounded-[12px] border border-blue-200 bg-blue-50/60 p-4">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E3A8A] text-white">
              <LockKeyhole className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900">
                Kuota Privasi ORMAWA: Maksimal {MAX_ACCOUNTS_PER_ORMAWA} Akun Pengurus Inti per
                Organisasi (TA 2026/2027)
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                Saat pergantian kepengurusan tahunan, nonaktifkan akun pengurus lama lalu tambahkan
                pengurus baru sesuai SK resmi.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {orgSummaries.map((org) => (
              <span
                key={org.shortName}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold',
                  org.activeCount >= MAX_ACCOUNTS_PER_ORMAWA
                    ? 'border-amber-300 bg-amber-50 text-amber-900'
                    : 'border-slate-200 bg-white text-slate-700',
                )}
              >
                <span>{org.shortName}:</span>
                <span className="font-mono text-[#1E3A8A]">
                  {org.activeCount}/{MAX_ACCOUNTS_PER_ORMAWA}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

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
                <th className="px-4 py-3.5">TTD QR</th>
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
                        <ShieldCheck className="h-3 w-3" /> QR Aktif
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
              Tambah Akun Resmi (Superadmin Kampus)
            </DialogTitle>
            <DialogDescription>
              Hanya Superadmin Kampus (Dekanat) yang dapat menerbitkan akun pengurus ORMAWA/UKM
              (maks. {MAX_ACCOUNTS_PER_ORMAWA} akun aktif/organisasi) dan akun penelaah.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => void handleAddUser(e)} className="space-y-3.5">
            <div className="space-y-1">
              <Label required>Nama Lengkap &amp; Gelar</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Ketua Umum / Dosen Pembina"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label required>Email Institusi</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@fasilkom.unsri.ac.id"
                />
              </div>
              <div className="space-y-1">
                <Label required>Kata Sandi Awal</Label>
                <Input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label required>Peran Sistem</Label>
                <SelectField value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
                  <option value="ORMAWA">Pengurus ORMAWA / UKM</option>
                  <option value="PEMBINA">Dosen Pembina</option>
                  <option value="BEM">BEM Fasilkom</option>
                  <option value="DEKANAT">Dekanat / Superadmin</option>
                </SelectField>
              </div>
              <div className="space-y-1">
                <Label>Jabatan Periode 2026/2027</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Wakil Ketua Umum HIMSI"
                />
              </div>
            </div>

            {role === 'ORMAWA' && (
              <div className="space-y-2 rounded-[10px] border border-slate-200 bg-slate-50 p-3">
                <div className="space-y-1">
                  <Label required>Organisasi / UKM</Label>
                  <SelectField value={orgShort} onChange={(e) => setOrgShort(e.target.value)}>
                    {SAMPLE_ORGANIZATIONS.map((org) => (
                      <option key={org.id} value={org.shortName}>
                        {org.shortName} — {org.name}
                      </option>
                    ))}
                  </SelectField>
                </div>
                <p className="flex items-center justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <RefreshCw className="h-3.5 w-3.5 text-[#1E3A8A]" />
                    Kuota aktif {orgShort} saat ini:
                  </span>
                  <strong
                    className={cn(
                      'font-mono',
                      selectedOrgActiveCount >= MAX_ACCOUNTS_PER_ORMAWA
                        ? 'text-red-600'
                        : 'text-[#1E3A8A]',
                    )}
                  >
                    {selectedOrgActiveCount} / {MAX_ACCOUNTS_PER_ORMAWA} akun
                  </strong>
                </p>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => setAddOpen(false)}>
                Batal
              </Button>
              <Button variant="primary" type="submit">
                Terbitkan Akun
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
