'use client';

import { useRouter } from 'next/navigation';
import { ArrowRight, QrCode, Search } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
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
      toast.error('Masukkan ID tanda tangan (UUID) atau tempel tautan QR dokumen');
      return;
    }
    const extracted = raw.match(UUID_EXTRACT_REGEX)?.[0] ?? raw;
    router.push(`/verify/${encodeURIComponent(extracted)}`);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Verifikasi Dokumen Pengesahan
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-500">
          Periksa keaslian proposal kegiatan ORMAWA Fasilkom Unsri dengan memasukkan ID tanda tangan
          atau menempel tautan dari QR Code Lembar Pengesahan.
        </p>
      </div>

      {/* Search Card */}
      <Card className="mx-auto mt-8 max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <QrCode className="h-4 w-4 text-[#1E3A8A]" />
            Cari ID Tanda Tangan
          </CardTitle>
          <CardDescription>
            Salin kode UUID di bawah stempel QR atau tempel URL hasil pemindaian QR.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="sig-id" required>
                ID Tanda Tangan / Tautan QR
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

      {/* Simple Steps */}
      <div className="mt-10 grid gap-6 text-xs text-slate-600 md:grid-cols-3">
        <div>
          <p className="font-semibold text-slate-900">1. Pindai QR Lembar Pengesahan</p>
          <p className="mt-1 leading-relaxed">
            Arahkan kamera ponsel ke QR Code pada Lembar Pengesahan PDF untuk membuka halaman bukti
            resmi.
          </p>
        </div>
        <div>
          <p className="font-semibold text-slate-900">2. Periksa Penanda Tangan</p>
          <p className="mt-1 leading-relaxed">
            Lihat catatan pengesahan Dosen Pembina, BEM, dan Dekanat beserta waktu tanda tangan.
          </p>
        </div>
        <div>
          <p className="font-semibold text-slate-900">3. Cocokkan Hash SHA-256</p>
          <p className="mt-1 leading-relaxed">
            Unggah salinan PDF di halaman hasil verifikasi untuk memastikan file belum pernah
            diubah.
          </p>
        </div>
      </div>
    </div>
  );
}
