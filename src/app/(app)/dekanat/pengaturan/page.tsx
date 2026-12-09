'use client';

import { Loader2, Save, Settings, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Switch } from '@/components/ui/toggle-controls';

export default function DekanatSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [universityName, setUniversityName] = useState('Universitas Sriwijaya');
  const [facultyName, setFacultyName] = useState('Fakultas Ilmu Komputer');
  const [verifyBaseUrl, setVerifyBaseUrl] = useState('https://sipena-project-rpl.vercel.app/verify');
  const [revDays, setRevDays] = useState('14');
  const [lpjDays, setLpjDays] = useState('14');
  const [maxPdfMb, setMaxPdfMb] = useState('10');
  const [emailNotif, setEmailNotif] = useState(true);
  const [autoReleaseHold, setAutoReleaseHold] = useState(true);
  const [publicAgendaEnabled, setPublicAgendaEnabled] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/settings', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.settings) return;
        const s = data.settings;
        setUniversityName(s.universityName ?? 'Universitas Sriwijaya');
        setFacultyName(s.facultyName ?? 'Fakultas Ilmu Komputer');
        setVerifyBaseUrl(s.verifyBaseUrl ?? 'https://sipena-project-rpl.vercel.app/verify');
        setRevDays(String(s.revisionDeadlineDays ?? 14));
        setLpjDays(String(s.lpjDeadlineDays ?? 14));
        setMaxPdfMb(String(s.maxPdfSizeMb ?? 10));
        setAutoReleaseHold(Boolean(s.autoReleaseHold));
        setEmailNotif(Boolean(s.emailNotifications));
        setPublicAgendaEnabled(Boolean(s.publicAgendaEnabled));
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          universityName: universityName.trim(),
          facultyName: facultyName.trim(),
          verifyBaseUrl: verifyBaseUrl.trim(),
          revisionDeadlineDays: Number(revDays) || 14,
          lpjDeadlineDays: Number(lpjDays) || 14,
          maxPdfSizeMb: Number(maxPdfMb) || 10,
          autoReleaseHold,
          emailNotifications: emailNotif,
          publicAgendaEnabled,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? 'Gagal menyimpan pengaturan');
        return;
      }
      toast.success('Pengaturan kebijakan sistem SiPENA berhasil disimpan');
    } catch {
      toast.error('Gagal terhubung ke server');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengaturan Sistem SiPENA"
        description="Konfigurasi batas waktu revisi, tenggat LPJ/SPJ, aturan penguncian slot, dan identitas pengesahan fakultas."
      />

      {loading ? (
        <div className="flex items-center justify-center py-14 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#1E3A8A]" />
          <span className="text-sm font-medium">Memuat pengaturan sistem...</span>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSave(e)} className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-[#1E3A8A]" />
                Kebijakan Pemberkasan &amp; Slot Gedung
              </CardTitle>
              <CardDescription>
                Aturan operasional baku untuk seluruh pengajuan ORMAWA/UKM TA 2026/2027.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="rev-days">Batas Revisi (Hari)</Label>
                  <Input
                    id="rev-days"
                    type="number"
                    min={1}
                    max={60}
                    value={revDays}
                    onChange={(e) => setRevDays(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lpj-days">Tenggat LPJ/SPJ (Hari)</Label>
                  <Input
                    id="lpj-days"
                    type="number"
                    min={1}
                    max={60}
                    value={lpjDays}
                    onChange={(e) => setLpjDays(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="max-pdf">Maks. Ukuran PDF (MB)</Label>
                  <Input
                    id="max-pdf"
                    type="number"
                    min={1}
                    max={25}
                    value={maxPdfMb}
                    onChange={(e) => setMaxPdfMb(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between gap-4 rounded-[10px] border border-slate-200 p-3.5">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Lepas Otomatis Slot HOLD Kedaluwarsa
                    </p>
                    <p className="text-xs text-slate-500">
                      Jika ORMAWA tidak mengunggah revisi dalam {revDays} hari, slot gedung dilepas
                      kembali.
                    </p>
                  </div>
                  <Switch checked={autoReleaseHold} onCheckedChange={setAutoReleaseHold} />
                </div>

                <div className="flex items-center justify-between gap-4 rounded-[10px] border border-slate-200 p-3.5">
                  <div>
                    <p className="text-sm font-bold text-slate-900">Notifikasi Email Otomatis</p>
                    <p className="text-xs text-slate-500">
                      Kirim email pemberitahuan untuk setiap perpindahan tahap, revisi, dan
                      pengingat LPJ.
                    </p>
                  </div>
                  <Switch checked={emailNotif} onCheckedChange={setEmailNotif} />
                </div>

                <div className="flex items-center justify-between gap-4 rounded-[10px] border border-slate-200 p-3.5">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Publikasi Agenda Kampus Publik
                    </p>
                    <p className="text-xs text-slate-500">
                      Tampilkan kegiatan berstatus Disetujui di halaman publik{' '}
                      <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] text-slate-700">
                        /agenda
                      </code>{' '}
                      tanpa login.
                    </p>
                  </div>
                  <Switch checked={publicAgendaEnabled} onCheckedChange={setPublicAgendaEnabled} />
                </div>
              </div>

              <div className="pt-2">
                <Button variant="primary" type="submit" disabled={saving}>
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Simpan Pengaturan
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                Identitas Lembar Pengesahan Digital
              </CardTitle>
              <CardDescription>
                Metadata kop institusi yang tercetak otomatis pada halaman pengesahan PDF.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5 text-sm">
              <div className="space-y-1">
                <Label>Nama Universitas</Label>
                <Input
                  value={universityName}
                  onChange={(e) => setUniversityName(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Nama Fakultas</Label>
                <Input value={facultyName} onChange={(e) => setFacultyName(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Domain Verifikasi QR Publik</Label>
                <Input
                  value={verifyBaseUrl}
                  onChange={(e) => setVerifyBaseUrl(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
              <div className="rounded-[10px] border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                Algoritma sidik jari integritas: <strong className="font-mono">SHA-256</strong> ·
                Standar dokumen: <strong>PDF saja (maks. {maxPdfMb} MB)</strong>.
              </div>
            </CardContent>
          </Card>
        </form>
      )}
    </div>
  );
}
