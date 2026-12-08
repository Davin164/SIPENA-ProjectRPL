'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarCheck2,
  FolderCheck,
  Info,
  Lock,
  Send,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/shared/file-dropzone';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label, Textarea } from '@/components/ui/input';
import { SAMPLE_SUBMISSIONS } from '@/lib/sample-data';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { previewToastMessage } from '@/lib/utils';

export default function UploadLpjSpjPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const submission =
    SAMPLE_SUBMISSIONS.find((s) => s.id === params.id) ??
    SAMPLE_SUBMISSIONS.find((s) => s.status === 'PELAKSANAAN') ??
    SAMPLE_SUBMISSIONS[6]!;

  const [preCompletionLocked, setPreCompletionLocked] = useState(false);
  const [notes, setNotes] = useState(
    'Kegiatan berjalan lancar dengan total 78 peserta hadir. Terlampir laporan pertanggungjawaban (LPJ), dokumentasi foto, daftar hadir, serta SPJ bukti transaksi lengkap.',
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(previewToastMessage('LPJ & SPJ dikirim langsung ke antrean Dekanat'));
    router.push(`/pengajuan/${submission.id}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/pengajuan/${submission.id}`}>
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Detail Pengajuan
          </Link>
        </Button>
      </div>

      <PageHeader
        title="Unggah Laporan LPJ &amp; SPJ"
        description={`${submission.code} · ${submission.title}`}
        badge={<StatusBadge status={submission.status} compact />}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPreCompletionLocked((v) => !v)}
          >
            {preCompletionLocked ? 'Buka Mode Pasca-Kegiatan' : 'Simulasi Belum Selesai (TC-18)'}
          </Button>
        }
      />

      {/* Info Direct to Dekanat */}
      <div className="flex items-start gap-3 rounded-[12px] border border-blue-200 bg-blue-50/70 p-4 text-xs text-slate-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A8A]" />
        <div>
          <p className="font-bold text-[#1E3A8A]">Alur Langsung ke Dekanat Fasilkom</p>
          <p className="mt-0.5 leading-relaxed">
            Berkas LPJ dan SPJ yang Anda kirimkan langsung masuk ke antrean verifikasi{' '}
            <strong>Dekanat</strong> (tidak perlu melewati Dosen Pembina maupun BEM kembali).
            Status berubah menjadi <strong>Menunggu Verifikasi LPJ/SPJ</strong> hingga diarsipkan.
          </p>
        </div>
      </div>

      {/* TC-18 Locked Preview Banner */}
      {preCompletionLocked ? (
        <Card className="border-amber-300 bg-amber-50/50">
          <CardContent className="flex flex-col items-center px-6 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-extrabold text-amber-950">
              Pengunggahan LPJ/SPJ Belum Dibuka
            </h2>
            <p className="mt-1.5 max-w-md text-sm font-semibold text-amber-900">
              {SYSTEM_MESSAGES.LPJ_NOT_ALLOWED}
            </p>
            <p className="mt-1 text-xs text-amber-800">
              Jadwal kegiatan tercatat pada {submission.eventDateLabel} ({submission.eventTimeLabel}
              ). Formulir akan terbuka otomatis setelah jam selesai kegiatan terlewati.
            </p>
          </CardContent>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Deadline & Event Card */}
          <Card>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 text-xs">
              <div className="flex items-center gap-3">
                <CalendarCheck2 className="h-5 w-5 text-[#1E3A8A]" />
                <div>
                  <p className="font-bold text-slate-900">
                    Kegiatan Terlaksana: {submission.eventDateLabel} ({submission.eventTimeLabel})
                  </p>
                  <p className="text-slate-500">Lokasi: {submission.venueName}</p>
                </div>
              </div>
              {submission.lpjDeadlineLabel && (
                <Badge variant={submission.lpjOverdue ? 'danger' : 'warning'}>
                  {submission.lpjOverdue && <AlertTriangle className="h-3 w-3" />}
                  Tenggat LPJ/SPJ: {submission.lpjDeadlineLabel}
                </Badge>
              )}
            </CardContent>
          </Card>

          {/* Dual Dropzone Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FolderCheck className="h-5 w-5 text-[#1E3A8A]" />
                Berkas Pertanggungjawaban (Wajib PDF · Maks. 10 MB)
              </CardTitle>
              <CardDescription>
                Unggah berkas LPJ (Laporan Pertanggungjawaban Kegiatan) dan SPJ (Surat
                Pertanggungjawaban Bukti Penggunaan Dana) dalam format PDF terpisah.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <FileDropzone
                  label="1. Berkas LPJ Kegiatan (PDF) *"
                  hint="Laporan hasil acara, daftar hadir, & dokumentasi · PDF maks. 10 MB"
                  defaultFileName="LPJ-Pelatihan-Git-OpenSource-2026.pdf"
                  defaultFileSize="4,12 MB"
                />
                <FileDropzone
                  label="2. Berkas SPJ Keuangan & Nota (PDF) *"
                  hint="Rekap bukti nota & kwitansi resmi dalam PDF · Maks. 10 MB"
                  defaultFileName="SPJ-Pelatihan-Git-OpenSource-2026.pdf"
                  defaultFileSize="2,85 MB"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="lpj-notes">Catatan &amp; Ringkasan Realisasi untuk Dekanat</Label>
                <Textarea
                  id="lpj-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <Button variant="outline" asChild>
                  <Link href={`/pengajuan/${submission.id}`}>Batal</Link>
                </Button>
                <Button variant="primary" size="lg" type="submit">
                  <Send className="h-4 w-4" />
                  Kirim LPJ &amp; SPJ ke Dekanat
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      )}
    </div>
  );
}
