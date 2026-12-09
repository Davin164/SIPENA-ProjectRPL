'use client';

import {
  CheckCircle2,
  KeyRound,
  QrCode,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  UserCircle2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useRolePreview } from '@/components/providers/role-preview-provider';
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

const DEFAULT_ROLE_QR_META: Record<
  UserRole,
  { signatureId: string; signerCode: string; stageLabel: string; sha256: string }
> = {
  PEMBINA: {
    signatureId: '11111111-1111-4111-8111-111111111111',
    signerCode: 'NIP 198905142018031001',
    stageLabel: 'Dosen Pembina',
    sha256: '4a7b2c1e9f0d8a6c5b3e2f1a8d7c6b5a4e3f2d1c0b9a8e7f6d5c4b3a2e1f0d9c',
  },
  BEM: {
    signatureId: '22222222-2222-4222-8222-222222222222',
    signerCode: 'NIM 09031282530060',
    stageLabel: 'BEM Fasilkom',
    sha256: '7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d',
  },
  DEKANAT: {
    signatureId: '33333333-3333-4333-8333-333333333333',
    signerCode: 'NIP 197804122005011002',
    stageLabel: 'Dekanat (Final)',
    sha256: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
  },
  ORMAWA: {
    signatureId: '33333333-3333-4333-8333-202600140001',
    signerCode: 'ID ORMAWA-HIMSI-2026',
    stageLabel: 'Ketua Pelaksana / ORMAWA',
    sha256: '5e21a94bc83d07f4a22c918e73b6f410d2a8e5c3b1904f7a6d2e8c4b1a3f9012',
  },
};

function generatePreviewSignatureId() {
  const randomHex = Array.from({ length: 12 }, () =>
    Math.floor(Math.random() * 16).toString(16),
  ).join('');
  return `33333333-3333-4333-8333-${randomHex}`;
}

export default function ProfilePage() {
  const { role, user, backendConfigured, isAuthenticated, updateUserLocal } = useRolePreview();
  const roleDefaults = DEFAULT_ROLE_QR_META[role];

  const [activeTab, setActiveTab] = useState<string>(role === 'ORMAWA' ? 'profil' : 'spesimen');
  const [signerName, setSignerName] = useState(user.name);
  const [signerTitle, setSignerTitle] = useState(user.positionTitle);
  const [phone, setPhone] = useState(user.phone);
  const [signerCode, setSignerCode] = useState(user.signerCode ?? roleDefaults.signerCode);
  const [signatureId, setSignatureId] = useState(roleDefaults.signatureId);
  const [qrColor, setQrColor] = useState<'#0F172A' | '#1E3A8A'>(
    user.qrColor === '#0F172A' ? '#0F172A' : '#1E3A8A',
  );
  const [showEmblem, setShowEmblem] = useState(user.showEmblem ?? true);
  const [signedAtLabel, setSignedAtLabel] = useState('Aktif · Terverifikasi SiPENA');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    const nextMeta = DEFAULT_ROLE_QR_META[role];
    setSignerName(user.name);
    setSignerTitle(user.positionTitle);
    setPhone(user.phone);
    setSignerCode(user.signerCode ?? nextMeta.signerCode);
    setSignatureId(nextMeta.signatureId);
    setSignedAtLabel('Aktif · Terverifikasi SiPENA');
    setActiveTab(role === 'ORMAWA' ? 'profil' : 'spesimen');
  }, [role, user.name, user.positionTitle, user.phone, user.signerCode]);

  const handleSaveProfile = async (successMsg: string) => {
    if (backendConfigured && isAuthenticated) {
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
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? 'Gagal menyimpan perubahan profil');
        return;
      }
      if (data.user) updateUserLocal(data.user);
    }
    toast.success(successMsg);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error('Kata sandi baru minimal 8 karakter');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Konfirmasi kata sandi baru tidak cocok');
      return;
    }
    if (backendConfigured && isAuthenticated) {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'PASSWORD', newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? 'Gagal memperbarui kata sandi');
        return;
      }
    }
    setNewPassword('');
    setConfirmPassword('');
    toast.success('Kata sandi berhasil diperbarui');
  };

  const handleRegenerateToken = () => {
    const nextId = generatePreviewSignatureId();
    const nowLabel = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());
    setSignatureId(nextId);
    setSignedAtLabel(`${nowLabel} WIB`);
    toast.success('Token QR tanda tangan baru berhasil dibuat');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profil &amp; Stempel TTD QR Digital"
        description="Kelola informasi akun, keamanan kata sandi, dan generator stempel tanda tangan QR yang siap ditempel pada dokumen."
        badge={<Badge variant="primary">{ROLE_LABELS[role].name}</Badge>}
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

        {/* Tab Data Diri */}
        <TabsContent value="profil">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Informasi Akun ({ROLE_LABELS[role].name})</CardTitle>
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
                    <Input
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Email Institusi</Label>
                    <Input key={user.id + '-email'} defaultValue={user.email} disabled />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label required>Jabatan / Posisi</Label>
                    <Input
                      value={signerTitle}
                      onChange={(e) => setSignerTitle(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>No. WhatsApp / Telepon</Label>
                    <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                </div>

                {user.organizationName && (
                  <div className="space-y-1.5">
                    <Label>Organisasi / UKM</Label>
                    <Input defaultValue={user.organizationName} disabled />
                  </div>
                )}

                <Button variant="primary" type="submit">
                  <Save className="h-4 w-4" />
                  Simpan Perubahan Profil
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Keamanan */}
        <TabsContent value="keamanan">
          <Card className="max-w-xl">
            <CardHeader>
              <CardTitle>Ubah Kata Sandi</CardTitle>
              <CardDescription>
                Gunakan kombinasi minimal 8 karakter dengan huruf besar dan angka.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => void handleChangePassword(e)} className="space-y-4">
                <div className="space-y-1.5">
                  <Label required>Kata Sandi Baru</Label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label required>Konfirmasi Kata Sandi Baru</Label>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                  />
                </div>
                <Button variant="primary" type="submit">
                  Perbarui Kata Sandi
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Generator Stempel TTD QR Digital */}
        <TabsContent value="spesimen">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Konfigurasi Stempel QR */}
            <Card className="lg:col-span-6">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <QrCode className="h-5 w-5 text-[#1E3A8A]" />
                      Konfigurasi Stempel TTD QR
                    </CardTitle>
                    <CardDescription>
                      Setiap pengesahan menghasilkan QR unik yang mengarah ke halaman verifikasi
                      publik SiPENA dan siap ditempel ke lembar pengesahan PDF.
                    </CardDescription>
                  </div>
                  <Badge variant="success">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    QR Siap Pakai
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
                    placeholder="Contoh: Dr. Wakil Dekan III Kemahasiswaan"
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
                      placeholder="Jabatan resmi"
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

                {/* Warna QR */}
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

                {/* Emblem Toggle */}
                <div className="flex items-center justify-between gap-4 rounded-[10px] border border-slate-200 bg-slate-50/70 p-3">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Tampilkan Lencana Tengah SP</p>
                    <p className="text-[11px] text-slate-500">
                      Error correction level H menjaga QR tetap terbaca cepat oleh kamera ponsel.
                    </p>
                  </div>
                  <Switch checked={showEmblem} onCheckedChange={setShowEmblem} />
                </div>

                {/* Token ID display */}
                <div className="rounded-[10px] border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Token Verifikasi QR Aktif
                  </p>
                  <p className="mt-0.5 break-all font-mono text-xs font-semibold text-[#1E3A8A]">
                    {signatureId}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <Button variant="outline" size="sm" type="button" onClick={handleRegenerateToken}>
                    <RefreshCw className="h-4 w-4" />
                    Generate Token QR Baru
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    type="button"
                    onClick={() =>
                      void handleSaveProfile(
                        'Preferensi stempel TTD QR disimpan untuk pengesahan dokumen',
                      )
                    }
                  >
                    <Save className="h-4 w-4" />
                    Simpan Pengaturan QR
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Right: Live Scannable QR Stamp Preview */}
            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  Pratinjau Stempel QR Siap Tempel
                </CardTitle>
                <CardDescription>
                  Pindai langsung dengan kamera HP atau unduh PNG untuk ditempel ke dokumen proposal
                  / surat resmi.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-[12px] border border-slate-200 bg-slate-50/80 p-4">
                  <QrSignatureStamp
                    signatureId={signatureId}
                    stageLabel={roleDefaults.stageLabel}
                    signerName={signerName || user.name}
                    signerTitle={signerTitle || user.positionTitle}
                    signerCode={signerCode || undefined}
                    signedAt={signedAtLabel}
                    sha256={roleDefaults.sha256}
                    darkColor={qrColor}
                    showEmblem={showEmblem}
                    allowDownload
                    showVerifyLink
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
                      stempel QR ini ditempel otomatis pada Halaman 3 (Lembar Pengesahan Digital).
                    </li>
                    <li>
                      Siapa pun dapat memindai QR menggunakan kamera ponsel untuk membuka halaman{' '}
                      <span className="font-mono font-semibold text-[#1E3A8A]">
                        /verify/&#123;id&#125;
                      </span>{' '}
                      dan memverifikasi hash <strong>SHA-256</strong> berkas PDF.
                    </li>
                    <li>
                      Anda juga dapat mengunduh stempel berformat <strong>PNG</strong> di atas untuk
                      ditempel secara manual pada surat pengantar atau lampiran cetak.
                    </li>
                  </ul>
                </div>

                {role === 'ORMAWA' && (
                  <p className="rounded-[10px] border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    Catatan: Pengesahan resmi lembar persetujuan dilakukan oleh{' '}
                    <strong>Dosen Pembina</strong>, <strong>BEM</strong>, dan{' '}
                    <strong>Dekanat</strong>. Akun <strong>ORMAWA</strong> tetap dapat mengunduh
                    stempel QR pratinjau untuk kebutuhan uji coba dan surat internal panitia.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
