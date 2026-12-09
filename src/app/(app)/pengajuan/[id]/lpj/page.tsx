'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarCheck2,
  FolderCheck,
  Info,
  Loader2,
  Send,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { FileDropzone, type UploadedFileMeta } from '@/components/shared/file-dropzone';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label, Textarea } from '@/components/ui/input';
import type { SubmissionItem } from '@/types/sipena';

export default function UploadLpjSpjPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [submission, setSubmission] = useState<SubmissionItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [lpjDoc, setLpjDoc] = useState<UploadedFileMeta | null>(null);
  const [spjDoc, setSpjDoc] = useState<UploadedFileMeta | null>(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!params.id) return;
    let active = true;
    fetch(`/api/submissions/${encodeURIComponent(params.id)}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok || !data.submission) {
          setErrorMsg(data.error ?? 'Pengajuan tidak ditemukan');
          return;
        }
        setSubmission(data.submission);
      })
      .catch(() => {
        if (active) setErrorMsg('Gagal memuat detail pengajuan');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [params.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submission) return;
    if (!lpjDoc) {
      toast.error('Berkas LPJ Kegiatan (PDF) wajib diunggah terlebih dahulu');
      return;
    }
    if (!spjDoc) {
      toast.error('Berkas SPJ Keuangan & Nota (PDF) wajib diunggah terlebih dahulu');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/submissions/${encodeURIComponent(submission.id)}/lpj`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lpjFileName: lpjDoc.fileName,
          lpjFileSizeBytes: lpjDoc.fileSizeBytes,
          lpjSha256: lpjDoc.sha256,
          lpjStoragePath: lpjDoc.storagePath,
          spjFileName: spjDoc.fileName,
          spjFileSizeBytes: spjDoc.fileSizeBytes,
          spjSha256: spjDoc.sha256,
          spjStoragePath: spjDoc.storagePath,
          notes: notes.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? 'Gagal mengirim berkas LPJ & SPJ');
        return;
      }
      toast.success('LPJ & SPJ berhasil dikirim langsung ke antrean Dekanat');
      router.push(`/pengajuan/${submission.id}`);
    } catch {
      toast.error('Terjadi kesalahan jaringan saat mengirim LPJ & SPJ');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="mr-2 h-6 w-6 animate-spin text-[#1E3A8A]" />
        <span className="text-sm font-medium">Memuat data pengajuan...</span>
      </div>
    );
  }

  if (!submission) {
    return (
      <Card className="mx-auto max-w-lg border-red-200 bg-red-50/40 text-center">
        <CardContent className="p-8">
          <AlertTriangle className="mx-auto h-10 w-10 text-red-600" />
          <h1 className="mt-3 text-lg font-extrabold text-red-900">Berkas Tidak Ditemukan</h1>
          <p className="mt-1 text-sm text-red-700">{errorMsg}</p>
          <Button variant="outline" className="mt-5" asChild>
            <Link href="/pengajuan">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Daftar Pengajuan
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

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
      />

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

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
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

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderCheck className="h-5 w-5 text-[#1E3A8A]" />
              Berkas Pertanggungjawaban (Wajib PDF · Maks. 10 MB)
            </CardTitle>
            <CardDescription>
              Unggah kedua berkas LPJ (Laporan Pertanggungjawaban Kegiatan) dan SPJ (Surat
              Pertanggungjawaban Bukti Penggunaan Dana) dalam format PDF terpisah.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <FileDropzone
                label="1. Berkas LPJ Kegiatan (PDF Wajib) *"
                hint="Laporan hasil acara, daftar hadir, & dokumentasi · PDF maks. 10 MB"
                uploadType="LPJ"
                onFileSelected={setLpjDoc}
              />
              <FileDropzone
                label="2. Berkas SPJ Keuangan & Nota (PDF Wajib) *"
                hint="Rekap bukti nota & kwitansi resmi dalam PDF · Maks. 10 MB"
                uploadType="SPJ"
                onFileSelected={setSpjDoc}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lpj-notes">Catatan &amp; Ringkasan Realisasi untuk Dekanat</Label>
              <Textarea
                id="lpj-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ringkasan jumlah peserta hadir, pelaksanaan acara, dan catatan keuangan..."
                rows={3}
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <Button variant="outline" asChild>
                <Link href={`/pengajuan/${submission.id}`}>Batal</Link>
              </Button>
              <Button
                variant="primary"
                size="lg"
                type="submit"
                disabled={submitting || !lpjDoc || !spjDoc}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Kirim LPJ &amp; SPJ ke Dekanat
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
