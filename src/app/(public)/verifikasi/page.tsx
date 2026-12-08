'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, FileCheck2, QrCode, Search, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { HashText } from '@/components/shared/hash-text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { SAMPLE_SUBMISSIONS } from '@/lib/sample-data';

export default function PublicVerificationPortalPage() {
  const router = useRouter();
  const [signatureId, setSignatureId] = useState('');

  const verifiedSamples = SAMPLE_SUBMISSIONS.flatMap((sub) =>
    sub.signatures.map((sig) => ({
      ...sig,
      code: sub.code,
      title: sub.title,
      organizationShort: sub.organizationShort,
    })),
  ).slice(0, 4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = signatureId.trim() || '33333333-3333-4333-8333-333333333333';
    router.push(`/verify/${encodeURIComponent(target)}`);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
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
          dengan memasukkan ID Tanda Tangan dari QR pada Lembar Pengesahan Digital.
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
            Salin kode ID di bawah QR Code Lembar Pengesahan atau pilih contoh dokumen tersertifikasi
            di bawah ini.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="sig-id">ID Tanda Tangan Digital</Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="sig-id"
                    value={signatureId}
                    onChange={(e) => setSignatureId(e.target.value)}
                    placeholder="Contoh: 33333333-3333-4333-8333-333333333333"
                    className="pl-9 font-mono text-xs"
                  />
                </div>
                <Button variant="primary" type="submit" className="shrink-0">
                  Cek Keaslian
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="rounded-[10px] border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
              <p className="font-bold text-slate-800">Uji cepat halaman detail verifikasi:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href="/verify/33333333-3333-4333-8333-333333333333">
                    TTD Final Dekanat (Valid)
                  </Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/verify/invalid-demo-id">Simulasi ID Tidak Ditemukan</Link>
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Recent Public Registry */}
      <div className="mt-10">
        <h2 className="text-base font-extrabold text-slate-900">
          Contoh Dokumen Bertanda Tangan Digital Terdaftar (TA 2026/2027)
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {verifiedSamples.map((item) => (
            <Card key={item.id} className="transition-all hover:border-[#1E3A8A]/40">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                      <FileCheck2 className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="font-mono text-xs font-bold text-[#1E3A8A]">{item.code}</span>
                      <p className="text-xs font-bold text-slate-900">{item.title}</p>
                    </div>
                  </div>
                  <Badge variant="success" className="shrink-0 text-[10px]">
                    {item.stage === 'DEKANAT_PROPOSAL' ? 'Dekanat Final' : item.stage}
                  </Badge>
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <p>
                    Penanda tangan: <strong className="text-slate-900">{item.signerName}</strong>
                  </p>
                  <p>Waktu pengesahan: {item.signedAt}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5">
                    <HashText value={item.sha256} />
                    <Link
                      href={`/verify/${item.id}`}
                      className="text-xs font-bold text-[#1E3A8A] hover:underline"
                    >
                      Buka Bukti →
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
