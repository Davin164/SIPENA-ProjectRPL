'use client';

import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, FileCheck2, QrCode, Search, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';

const UUID_EXTRACT_REGEX = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

export default function PublicVerificationPortalPage() {
  const router = useRouter();
  const [signatureInput, setSignatureInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = signatureInput.trim();
    if (!raw) {
      toast.error('Masukkan ID Tanda Tangan Digital (UUID) atau tempel tautan QR dokumen');
      return;
    }
    const extracted = raw.match(UUID_EXTRACT_REGEX)?.[0] ?? raw;
    router.push(`/verify/${encodeURIComponent(extracted)}`);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <Badge variant="success" className="px-3 py-1">
          <ShieldCheck className="h-3.5 w-3.5" />
          Portal Verifikasi Keaslian Dokumen SiPENA
        </Badge>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          Verifikasi Tanda Tangan Digital &amp; QR Dokumen
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Pastikan keaslian proposal kegiatan ORMAWA/UKM Fakultas Ilmu Komputer Universitas Sriwijaya
          dengan memindai QR Code atau memasukkan ID Tanda Tangan dari Lembar Pengesahan Digital.
        </p>
      </div>

      {/* Search Card */}
      <Card className="mx-auto mt-8 max-w-2xl border-blue-200/80 shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <QrCode className="h-5 w-5 text-[#1E3A8A]" />
            Cari Berdasarkan ID Tanda Tangan (Signature UUID)
          </CardTitle>
          <CardDescription>
            Salin kode UUID di bawah stempel QR Lembar Pengesahan atau tempel langsung URL hasil
            pemindaian QR.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="sig-id" required>
                ID Tanda Tangan Digital / Tautan QR
              </Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="sig-id"
                    value={signatureInput}
                    onChange={(e) => setSignatureInput(e.target.value)}
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                    className="pl-9 font-mono text-xs"
                    required
                  />
                </div>
                <Button variant="primary" type="submit" className="shrink-0">
                  Cek Keaslian
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Verification How-To Cards */}
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="space-y-2 p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#1E3A8A]">
              <QrCode className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-extrabold text-slate-900">1. Pindai QR Lembar Pengesahan</h2>
            <p className="text-xs leading-relaxed text-slate-600">
              Arahkan kamera ponsel ke QR Code pada Lembar Pengesahan PDF untuk langsung membuka
              halaman bukti verifikasi resmi.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-extrabold text-slate-900">2. Cek Rantai Pengesahan</h2>
            <p className="text-xs leading-relaxed text-slate-600">
              Sistem menampilkan identitas penanda tangan resmi (Dosen Pembina, BEM, dan Dekanat)
              beserta waktu pengesahan langsung dari database fakultas.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-extrabold text-slate-900">3. Uji Sidik Jari SHA-256</h2>
            <p className="text-xs leading-relaxed text-slate-600">
              Unggah file PDF yang Anda terima di halaman detail verifikasi untuk memastikan berkas
              identik 100% dan tidak pernah dimodifikasi.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
