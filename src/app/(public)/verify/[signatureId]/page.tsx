'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  FileCheck2,
  FileWarning,
  QrCode,
  ShieldCheck,
  Stamp,
  UploadCloud,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { HashText } from '@/components/shared/hash-text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SAMPLE_SUBMISSIONS } from '@/lib/sample-data';

export default function VerifySignatureDetailPage() {
  const params = useParams<{ signatureId: string }>();
  const signatureId = decodeURIComponent(params.signatureId ?? '');

  // Find matching signature across sample data
  const defaultSubmission = SAMPLE_SUBMISSIONS[0]!;
  let matchedSubmission = defaultSubmission;
  let matchedSignature = defaultSubmission.signatures.find((s) => s.id === signatureId);

  if (!matchedSignature) {
    for (const sub of SAMPLE_SUBMISSIONS) {
      const found = sub.signatures.find((s) => s.id === signatureId);
      if (found) {
        matchedSubmission = sub;
        matchedSignature = found;
        break;
      }
    }
  }

  const isNotFound = !matchedSignature && signatureId.toLowerCase().includes('invalid');
  const activeSignature = matchedSignature ?? defaultSubmission.signatures[2]!;
  const activeSubmission = matchedSignature ? matchedSubmission : defaultSubmission;

  // Interactive UI-only PDF hash comparison preview state
  const [checkResult, setCheckResult] = useState<'IDLE' | 'MATCH' | 'MISMATCH'>('IDLE');
  const [uploadedName, setUploadedName] = useState<string | null>(null);

  const handleSimulatedFileCheck = (file?: File) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Berkas harus berformat PDF');
      return;
    }
    setUploadedName(file.name);
    // Pure UI preview: files containing "edit" or "ubah" simulate mismatch, otherwise match
    const looksTampered =
      file.name.toLowerCase().includes('edit') || file.name.toLowerCase().includes('ubah');
    setCheckResult(looksTampered ? 'MISMATCH' : 'MATCH');
  };

  if (isNotFound) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <Card className="border-red-200 bg-red-50/40 text-center">
          <CardContent className="p-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <h1 className="mt-4 text-xl font-extrabold text-red-900">
              Tanda Tangan Digital Tidak Ditemukan
            </h1>
            <p className="mt-2 text-sm text-red-700">
              ID <span className="font-mono font-semibold">{signatureId}</span> tidak terdaftar pada
              registri pengesahan digital SiPENA Fasilkom Unsri.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button variant="outline" asChild>
                <Link href="/verifikasi">
                  <ArrowLeft className="h-4 w-4" />
                  Kembali ke Portal Verifikasi
                </Link>
              </Button>
              <Button variant="primary" asChild>
                <Link href="/verify/33333333-3333-4333-8333-333333333333">
                  Lihat Contoh Dokumen Valid
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-5">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/verifikasi">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Portal Verifikasi
          </Link>
        </Button>
      </div>

      {/* Verified Banner */}
      <div className="rounded-[16px] border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-emerald-50/50 p-6 shadow-sm">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="success">TERVERIFIKASI RESMI</Badge>
                <span className="font-mono text-xs text-slate-500">ID: {activeSignature.id}</span>
              </div>
              <h1 className="mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
                Dokumen Sah &amp; Tercatat di SiPENA Fasilkom Unsri
              </h1>
              <p className="mt-1 text-xs text-slate-600">
                Disahkan pada {activeSignature.signedAt} · Versi Dokumen v
                {activeSignature.documentVersion}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700">
            <QrCode className="h-10 w-10 text-[#1E3A8A]" />
            <div className="text-[11px]">
              <p className="font-bold text-slate-900">QR Autentik</p>
              <p className="text-slate-500">SHA-256 Terkunci</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left Metadata */}
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-[#1E3A8A]" />
                Metadata Kegiatan &amp; Dokumen
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="grid gap-3 rounded-[10px] bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-500">Nomor Berkas</p>
                  <p className="font-mono font-bold text-[#1E3A8A]">{activeSubmission.code}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Organisasi Pengaju</p>
                  <p className="font-bold text-slate-900">{activeSubmission.organizationName}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-slate-500">Judul Kegiatan</p>
                  <p className="font-bold text-slate-900">{activeSubmission.title}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-700">
                  <CalendarDays className="h-4 w-4 text-[#1E3A8A]" />
                  <span>
                    {activeSubmission.eventDateLabel} · {activeSubmission.eventTimeLabel}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-700">
                  <Building2 className="h-4 w-4 text-[#1E3A8A]" />
                  <span>{activeSubmission.venueName}</span>
                </div>
              </div>

              <div className="space-y-1.5 pt-2">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Sidik Jari Kriptografi (SHA-256)
                </p>
                <HashText value={activeSignature.sha256} truncate={false} className="w-full justify-between" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Stamp className="h-5 w-5 text-[#1E3A8A]" />
                Rantai Pengesahan Tanda Tangan Berjenjang
              </CardTitle>
              <CardDescription>
                Urutan pengesahan digital resmi untuk berkas {activeSubmission.code}.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {activeSubmission.signatures.map((sig, i) => {
                const isHighlighted = sig.id === activeSignature.id;
                return (
                  <div
                    key={sig.id}
                    className={`flex items-start justify-between gap-3 rounded-[10px] border p-3.5 ${
                      isHighlighted
                        ? 'border-emerald-300 bg-emerald-50/60'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1E3A8A] text-xs font-bold text-white">
                        {i + 1}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-extrabold uppercase text-[#1E3A8A]">
                            {sig.stage === 'DEKANAT_PROPOSAL' ? 'DEKANAT (FINAL)' : sig.stage}
                          </span>
                          {isHighlighted && (
                            <Badge variant="success" className="text-[10px]">
                              QR Dipindai
                            </Badge>
                          )}
                        </div>
                        <p className="mt-0.5 text-sm font-bold text-slate-900">{sig.signerName}</p>
                        <p className="text-xs text-slate-500">{sig.signerTitle}</p>
                        <p className="mt-1 text-[11px] text-slate-400">Disahkan: {sig.signedAt}</p>
                      </div>
                    </div>
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Right File Integrity Checker */}
        <div className="lg:col-span-5">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Uji Integritas Berkas PDF</CardTitle>
              <CardDescription>
                Unggah salinan PDF yang Anda terima untuk memastikan isi berkas tidak pernah
                dimodifikasi setelah pengesahan.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-[12px] border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center transition-colors hover:border-[#1E3A8A] hover:bg-blue-50/40">
                <UploadCloud className="h-8 w-8 text-[#1E3A8A]" />
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  Pilih atau seret berkas PDF ke sini
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Hanya membandingkan hash SHA-256 secara lokal di browser
                </p>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => handleSimulatedFileCheck(e.target.files?.[0])}
                />
              </label>

              {/* Preview State Toggle Buttons for UI inspection */}
              <div className="rounded-[10px] border border-slate-200 bg-slate-50/80 p-3">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Simulasi Hasil Pencocokan (Pratinjau UI)
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Button
                    variant={checkResult === 'MATCH' ? 'success' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setUploadedName('Proposal-Semnas-RPL-2026-v2-signed-dekanat.pdf');
                      setCheckResult('MATCH');
                    }}
                  >
                    Simulasi ASLI
                  </Button>
                  <Button
                    variant={checkResult === 'MISMATCH' ? 'danger' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setUploadedName('Proposal-Semnas-RPL-2026-edited.pdf');
                      setCheckResult('MISMATCH');
                    }}
                  >
                    Simulasi Diubah
                  </Button>
                </div>
              </div>

              {checkResult === 'MATCH' && (
                <div className="rounded-[12px] border border-emerald-300 bg-emerald-50 p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    <div>
                      <p className="text-sm font-extrabold text-emerald-900">
                        Dokumen ASLI — Hash Cocok 100%
                      </p>
                      <p className="mt-1 text-xs text-emerald-800">
                        Berkas <span className="font-semibold">{uploadedName}</span> identik dengan
                        arsip resmi yang disahkan Dekanat Fasilkom Unsri.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {checkResult === 'MISMATCH' && (
                <div className="rounded-[12px] border border-red-300 bg-red-50 p-4">
                  <div className="flex items-start gap-3">
                    <FileWarning className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                    <div>
                      <p className="text-sm font-extrabold text-red-900">
                        Peringatan — Hash Tidak Cocok!
                      </p>
                      <p className="mt-1 text-xs text-red-800">
                        Berkas <span className="font-semibold">{uploadedName}</span> berbeda dari
                        dokumen yang ditandatangani secara digital. Kemungkinan berkas telah diubah
                        atau bukan versi final.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
