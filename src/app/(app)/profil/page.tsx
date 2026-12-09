'use client';

import {
  CheckCircle2,
  KeyRound,
  Loader2,
  QrCode,
  Save,
  ShieldCheck,
  Sparkles,
  UserCircle2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/components/providers/auth-provider';
import { PageHeader } from '@/components/shared/page-header';
import { QrSignatureStamp } from '@/components/shared/qr-signature-stamp';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/toggle-controls';
import { ROLE_LABELS, type UserRole } from '@/lib/status';
import { cn } from '@/lib/utils';

const STAGE_LABEL_BY_ROLE: Record<UserRole, string> = {
  PEMBINA: 'Dosen Pembina',
  BEM: 'BEM Fasilkom',
  DEKANAT: 'Dekanat (Final)',
  ORMAWA: 'Pengurus ORMAWA / UKM',
};

export default function ProfilePage() {
  const { role, user, updateUserLocal } = useAuth();
  const activeRole = role ?? 'ORMAWA';

  const [activeTab, setActiveTab] = useState<string>(activeRole === 'ORMAWA' ? 'profil' : 'spesimen');
  const [signerName, setSignerName] = useState(user?.name ?? '');
  const [signerTitle, setSignerTitle] = useState(user?.positionTitle ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [signerCode, setSignerCode] = useState(user?.signerCode ?? '');
  const [qrColor, setQrColor] = useState<'#0F172A' | '#1E3A8A'>(
    user?.qrColor === '#0F172A' ? '#0F172A' : '#1E3A8A',
  );
  const [showEmblem, setShowEmblem] = useState(user?.showEmblem ?? true);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (!user) return;
    setSignerName(user.name);
    setSignerTitle(user.positionTitle);
    setPhone(user.phone);
    setSignerCode(user.signerCode ?? '');
    setQrColor(user.qrColor === '#0F172A' ? '#0F172A' : '#1E3A8A');
    setShowEmblem(user.showEmblem ?? true);
  }, [user]);

  if (!user) return null;

  const handleSaveProfile = async (successMsg: string) => {
    setSavingProfile(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: signerName.trim() || user.name,
          positionTitle: signerTitle.trim() || user.positionTitle,
          phone: phone.trim(),
          signerCode: signerCode.trim() || null,
          qrColor,
          showEmblem,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? 'Gagal menyimpan perubahan profil');
        return;
      }
      if (data.user) updateUserLocal(data.user);
      toast.success(successMsg);
    } catch {
      toast.error('Gagal terhubung ke server');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error('Kata sandi saat ini wajib diisi');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('Kata sandi baru minimal 8 karakter');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Konfirmasi kata sandi baru tidak cocok');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'PASSWORD',
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? 'Gagal memperbarui kata sandi');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Kata sandi berhasil diperbarui');
    } catch {
      toast.error('Gagal terhubung ke server');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profil &amp; Stempel TTD QR Digital"
        description="Kelola informasi akun, keamanan kata sandi, dan preferensi stempel tanda tangan QR pengesahan dokumen."
        badge={<Badge variant="primary">{ROLE_LABELS[activeRole].name}</Badge>}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="profil">
            <UserCircle2 className="h-4 w-4" />
            Data Diri
          </TabsTrigger>
          <TabsTrigger value="keamanan">
            <KeyRound className="h-4 w-4" />
            Keamanan &amp; Sandi
          </TabsTrigger>
          <TabsTrigger value="spesimen">
            <QrCode className="h-4 w-4" />
            Stempel TTD QR Digital
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profil">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Informasi Akun ({ROLE_LABELS[activeRole].name})</CardTitle>
              <CardDescription>
                Nama dan jabatan ini akan dicantumkan pada dokumen pengajuan maupun stempel QR
                lembar pengesahan digital.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSaveProfile('Perubahan profil berhasil disimpan');
                }}
                className="space-y-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label required>Nama Lengkap &amp; Gelar</Label>
                    <Input value={signerName} onChange={(e) => setSignerName(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Email Institusi</Label>
                    <Input value={user.email} disabled />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label required>Jabatan / Posisi</Label>
                    <Input value={signerTitle} onChange={(e) => setSignerTitle(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>No. WhatsApp / Telepon</Label>
                    <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                </div>

                {user.organizationName && (
                  <div className="space-y-1.5">
                    <Label>Organisasi / UKM</Label>
                    <Input value={user.organizationName} disabled />
                  </div>
                )}

                <Button variant="primary" type="submit" disabled={savingProfile}>
                  {savingProfile ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Simpan Perubahan Profil
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="keamanan">
          <Card className="max-w-xl">
            <CardHeader>
              <CardTitle>Ubah Kata Sandi</CardTitle>
              <CardDescription>
                Verifikasi kata sandi saat ini terlebih dahulu, lalu masukkan kata sandi baru
                minimal 8 karakter.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => void handleChangePassword(e)} className="space-y-4">
                <div className="space-y-1.5">
                  <Label required>Kata Sandi Saat Ini</Label>
                  <Input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Masukkan kata sandi lama"
                    autoComplete="current-password"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label required>Kata Sandi Baru</Label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    autoComplete="new-password"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label required>Konfirmasi Kata Sandi Baru</Label>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    autoComplete="new-password"
                    required
                  />
                </div>
                <Button variant="primary" type="submit" disabled={savingPassword}>
                  {savingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
                  Perbarui Kata Sandi
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="spesimen">
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-6">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <QrCode className="h-5 w-5 text-[#1E3A8A]" />
                      Konfigurasi Stempel TTD QR
                    </CardTitle>
                    <CardDescription>
                      Setiap pengesahan dokumen menerbitkan UUID QR unik di database yang mengarah
                      langsung ke halaman verifikasi publik SiPENA.
                    </CardDescription>
                  </div>
                  <Badge variant="success">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    QR Aktif
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="qr-name" required>
                    Nama Penandatangan &amp; Gelar
                  </Label>
                  <Input
                    id="qr-name"
                    value={signerName}
                    onChange={(e) => setSignerName(e.target.value)}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="qr-title" required>
                      Jabatan pada Stempel
                    </Label>
                    <Input
                      id="qr-title"
                      value={signerTitle}
                      onChange={(e) => setSignerTitle(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="qr-code">NIP / NIM / Kode Identitas</Label>
                    <Input
                      id="qr-code"
                      value={signerCode}
                      onChange={(e) => setSignerCode(e.target.value)}
                      className="font-mono text-xs"
                      placeholder="NIP / NIM"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Warna Tinta QR Code</Label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setQrColor('#1E3A8A')}
                      className={cn(
                        'flex items-center gap-2.5 rounded-[10px] border p-2.5 text-left text-xs font-semibold transition-all',
                        qrColor === '#1E3A8A'
                          ? 'border-[#1E3A8A] bg-blue-50/70 text-[#1E3A8A] ring-2 ring-[#1E3A8A]/15'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
                      )}
                    >
                      <span className="h-5 w-5 shrink-0 rounded-md bg-[#1E3A8A]" />
                      <span>Indigo Fasilkom (#1E3A8A)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setQrColor('#0F172A')}
                      className={cn(
                        'flex items-center gap-2.5 rounded-[10px] border p-2.5 text-left text-xs font-semibold transition-all',
                        qrColor === '#0F172A'
                          ? 'border-slate-900 bg-slate-100 text-slate-900 ring-2 ring-slate-900/15'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
                      )}
                    >
                      <span className="h-5 w-5 shrink-0 rounded-md bg-[#0F172A]" />
                      <span>Hitam Resmi (#0F172A)</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-[10px] border border-slate-200 bg-slate-50/70 p-3">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Tampilkan Lencana Tengah SP</p>
                    <p className="text-[11px] text-slate-500">
                      Error correction level H menjaga QR tetap terbaca cepat oleh kamera ponsel.
                    </p>
                  </div>
                  <Switch checked={showEmblem} onCheckedChange={setShowEmblem} />
                </div>

                <div className="flex justify-end pt-1">
                  <Button
                    variant="primary"
                    size="sm"
                    type="button"
                    disabled={savingProfile}
                    onClick={() =>
                      void handleSaveProfile(
                        'Preferensi stempel TTD QR berhasil disimpan ke akun Anda',
                      )
                    }
                  >
                    {savingProfile ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Simpan Pengaturan QR
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  Tampilan Stempel QR Pengesahan Aktif
                </CardTitle>
                <CardDescription>
                  Format stempel QR yang digunakan otomatis saat Anda mengesahkan dokumen di SiPENA.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-[12px] border border-slate-200 bg-slate-50/80 p-4">
                  <QrSignatureStamp
                    signatureId={user.id}
                    stageLabel={STAGE_LABEL_BY_ROLE[activeRole]}
                    signerName={signerName || user.name}
                    signerTitle={signerTitle || user.positionTitle}
                    signerCode={signerCode || undefined}
                    signedAt="Diterbitkan otomatis saat pengesahan"
                    sha256="Terhitung otomatis dari berkas PDF resmi"
                    darkColor={qrColor}
                    showEmblem={showEmblem}
                    allowDownload
                  />
                </div>

                <div className="rounded-[10px] border border-blue-200 bg-blue-50/60 p-3.5 text-xs text-slate-700">
                  <p className="flex items-center gap-1.5 font-bold text-[#1E3A8A]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Cara Kerja Stempel QR di SiPENA
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-slate-600">
                    <li>
                      Saat <strong>Dosen Pembina</strong>, <strong>BEM</strong>, atau{' '}
                      <strong>Dekanat</strong> menyetujui berkas di menu <em>Antrean Telaah</em>,
                      UUID tanda tangan baru dicatat ke database dan ditempel pada Lembar Pengesahan
                      Digital.
                    </li>
                    <li>
                      Setiap QR mengarah ke halaman{' '}
                      <span className="font-mono font-semibold text-[#1E3A8A]">
                        /verify/&#123;id&#125;
                      </span>{' '}
                      untuk pengecekan identitas penanda tangan dan hash <strong>SHA-256</strong>{' '}
                      dokumen PDF.
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
