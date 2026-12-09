'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Clock,
  Download,
  FileText,
  FolderUp,
  Globe,
  History,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useRolePreview } from '@/components/providers/role-preview-provider';
import { ConfirmDialog } from '@/components/shared/dialogs';
import { HashText } from '@/components/shared/hash-text';
import { PdfPreviewPane } from '@/components/shared/pdf-preview-pane';
import { QrSignatureStamp } from '@/components/shared/qr-signature-stamp';
import { StageStepper } from '@/components/shared/stage-stepper';
import { SlotStatusBadge, StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SAMPLE_SUBMISSIONS } from '@/lib/sample-data';

export default function SubmissionDetailPage() {
  const params = useParams<{ id: string }>();
  const { backendConfigured, isAuthenticated } = useRolePreview();
  const submission =
    SAMPLE_SUBMISSIONS.find((s) => s.id === params.id) ?? SAMPLE_SUBMISSIONS[0]!;

  const [cancelOpen, setCancelOpen] = useState(false);
  const lastSignature = submission.signatures[submission.signatures.length - 1];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/pengajuan">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Daftar Pengajuan
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {lastSignature && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/verify/${lastSignature.id}`}>
                <QrCode className="h-4 w-4 text-[#1E3A8A]" />
                Halaman Verifikasi QR
              </Link>
            </Button>
          )}
          {submission.status.startsWith('REVISI_') && (
            <Button variant="accent" size="sm" asChild>
              <Link href={`/pengajuan/${submission.id}/edit`}>
                <RotateCcw className="h-4 w-4" />
                Perbaiki &amp; Unggah Revisi
              </Link>
            </Button>
          )}
          {['DISETUJUI', 'PELAKSANAAN', 'REVISI_LPJ_SPJ'].includes(submission.status) && (
            <Button variant="primary" size="sm" asChild>
              <Link href={`/pengajuan/${submission.id}/lpj`}>
                <FolderUp className="h-4 w-4" />
                Unggah LPJ / SPJ
              </Link>
            </Button>
          )}
          {submission.status !== 'DIBATALKAN' && submission.status !== 'SELESAI_ARSIP' && (
            <Button variant="danger-outline" size="sm" onClick={() => setCancelOpen(true)}>
              <XCircle className="h-4 w-4" />
              Batalkan
            </Button>
          )}
        </div>
      </div>

      {/* Header Summary Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#1E3A8A]">
                  {submission.code}
                </span>
                <Badge variant="primary">{submission.organizationShort}</Badge>
                <StatusBadge status={submission.status} />
                <SlotStatusBadge status={submission.slotStatus} />
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {submission.title}
              </h1>
              <p className="text-sm text-slate-600">{submission.organizationName}</p>
            </div>

            <div className="rounded-[10px] border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <p>
                Versi Proposal:{' '}
                <strong className="text-slate-900">v{Math.max(1, submission.versionCount)}</strong>
              </p>
              <p className="mt-1">
                Siklus Persetujuan:{' '}
                <strong className="text-slate-900">Siklus #{submission.approvalCycle}</strong>
              </p>
              <p className="mt-1">
                Pembaruan Terakhir:{' '}
                <strong className="text-slate-900">{submission.updatedAtLabel}</strong>
              </p>
            </div>
          </div>

          {/* 7-Step Progress Stepper */}
          <div className="mt-6 rounded-[12px] border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
              Progres Alur Pemberkasan (7 Tahap)
            </p>
            <StageStepper status={submission.status} signatures={submission.signatures} />
          </div>
        </CardContent>
      </Card>

      {/* Active Revision Card if applicable */}
      {submission.latestRevisionNote && (
        <div className="flex flex-col justify-between gap-4 rounded-[12px] border border-amber-300 bg-amber-50 p-5 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-extrabold text-amber-950">
                Catatan Revisi dari {submission.latestRevisionNote.stage}
              </span>
              {submission.revisionDeadlineDays && (
                <Badge variant="warning">Sisa {submission.revisionDeadlineDays} hari</Badge>
              )}
            </div>
            <p className="text-xs text-amber-800">
              Oleh {submission.latestRevisionNote.reviewer} · {submission.latestRevisionNote.date}
            </p>
            <p className="mt-2 rounded-lg bg-white/80 p-3 text-sm text-amber-950">
              &ldquo;{submission.latestRevisionNote.note}&rdquo;
            </p>
          </div>
          <Button variant="accent" className="shrink-0" asChild>
            <Link href={`/pengajuan/${submission.id}/edit`}>Perbaiki Sekarang →</Link>
          </Button>
        </div>
      )}

      {/* 4 Detail Tabs */}
      <Tabs defaultValue="ringkasan">
        <TabsList>
          <TabsTrigger value="ringkasan">Ringkasan</TabsTrigger>
          <TabsTrigger value="jadwal">Jadwal &amp; Gedung</TabsTrigger>
          <TabsTrigger value="dokumen">
            Dokumen Berversi ({submission.documents.length})
          </TabsTrigger>
          <TabsTrigger value="timeline">
            Timeline &amp; TTD ({submission.timeline.length})
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Ringkasan */}
        <TabsContent value="ringkasan">
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Deskripsi &amp; Susunan Acara</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5 text-sm">
                <p className="leading-relaxed text-slate-700">{submission.description}</p>

                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Susunan Acara (Rundown)
                  </p>
                  <div className="overflow-hidden rounded-[10px] border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500">
                        <tr>
                          <th className="px-3.5 py-2.5">Waktu</th>
                          <th className="px-3.5 py-2.5">Kegiatan</th>
                          <th className="px-3.5 py-2.5">PIC</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {submission.rundown.map((row) => (
                          <tr key={`${row.time}-${row.activity}`}>
                            <td className="px-3.5 py-2.5 font-mono font-semibold text-[#1E3A8A]">
                              {row.time}
                            </td>
                            <td className="px-3.5 py-2.5 font-medium text-slate-800">
                              {row.activity}
                            </td>
                            <td className="px-3.5 py-2.5 text-slate-500">{row.pic}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4 lg:col-span-5">
              <Card>
                <CardHeader>
                  <CardTitle>Informasi Pelaksanaan</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                      <Users className="h-4 w-4" /> Target Peserta
                    </span>
                    <span className="font-bold text-slate-900">
                      {submission.targetParticipants} Orang
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                      <Globe className="h-4 w-4" /> Mode Pelaksanaan
                    </span>
                    <Badge variant="outline">{submission.eventMode}</Badge>
                  </div>
                  {submission.onlineLink && (
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <span className="text-slate-500">Tautan Daring</span>
                      <span className="truncate font-mono text-[#1E3A8A]">
                        {submission.onlineLink}
                      </span>
                    </div>
                  )}
                  {submission.lpjDeadlineLabel && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Tenggat LPJ/SPJ</span>
                      <span
                        className={`font-bold ${
                          submission.lpjOverdue ? 'text-red-600' : 'text-slate-900'
                        }`}
                      >
                        {submission.lpjDeadlineLabel}
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {(submission.pembinaNote || submission.bemNote) && (
                <Card>
                  <CardHeader>
                    <CardTitle>Catatan Penelaah</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    {submission.pembinaNote && (
                      <div className="rounded-[10px] border border-slate-200 bg-slate-50 p-3">
                        <p className="font-bold text-[#1E3A8A]">Dosen Pembina</p>
                        <p className="mt-1 text-slate-700">{submission.pembinaNote}</p>
                      </div>
                    )}
                    {submission.bemNote && (
                      <div className="rounded-[10px] border border-slate-200 bg-slate-50 p-3">
                        <p className="font-bold text-sky-700">BEM Fasilkom</p>
                        <p className="mt-1 text-slate-700">{submission.bemNote}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: Jadwal & Gedung */}
        <TabsContent value="jadwal">
          <Card>
            <CardHeader>
              <CardTitle>Detail Penguncian Slot Gedung</CardTitle>
              <CardDescription>
                Penguncian otomatis menjamin tidak ada dua ORMAWA memakai ruangan pada jam yang
                sama.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-[12px] border border-slate-200 bg-slate-50 p-4">
                <CalendarDays className="h-5 w-5 text-[#1E3A8A]" />
                <p className="mt-2 text-xs text-slate-500">Tanggal &amp; Jam</p>
                <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                  {submission.eventDateLabel}
                </p>
                <p className="text-xs font-semibold text-[#1E3A8A]">{submission.eventTimeLabel}</p>
              </div>
              <div className="rounded-[12px] border border-slate-200 bg-slate-50 p-4">
                <Building2 className="h-5 w-5 text-[#1E3A8A]" />
                <p className="mt-2 text-xs text-slate-500">Gedung / Ruangan</p>
                <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                  {submission.venueName}
                </p>
                <p className="font-mono text-xs text-slate-500">
                  Kode: {submission.venueCode ?? 'DARING'}
                </p>
              </div>
              <div className="rounded-[12px] border border-slate-200 bg-slate-50 p-4">
                <Clock className="h-5 w-5 text-[#1E3A8A]" />
                <p className="mt-2 text-xs text-slate-500">Status Penguncian</p>
                <div className="mt-1.5">
                  <SlotStatusBadge status={submission.slotStatus ?? 'HOLD'} />
                </div>
                <Link
                  href="/kalender"
                  className="mt-2 inline-block text-xs font-bold text-[#1E3A8A] hover:underline"
                >
                  Lihat di Kalender Gedung →
                </Link>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Dokumen Berversi */}
        <TabsContent value="dokumen">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              {submission.documents.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center text-sm text-slate-500">
                    Belum ada berkas PDF yang diunggah pada draft ini.
                  </CardContent>
                </Card>
              ) : (
                submission.documents.map((doc) => (
                  <Card key={doc.id} className={doc.isSigned ? 'border-emerald-200' : undefined}>
                    <CardContent className="space-y-2.5 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <FileText className="h-5 w-5 shrink-0 text-[#1E3A8A]" />
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge variant="primary" className="text-[10px]">
                                {doc.type} v{doc.version}
                              </Badge>
                              {doc.isSigned && (
                                <Badge variant="success" className="text-[10px]">
                                  <ShieldCheck className="h-3 w-3" />
                                  {doc.signedStage}
                                </Badge>
                              )}
                            </div>
                            <p className="mt-1 break-all text-xs font-bold text-slate-900">
                              {doc.fileName}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 shrink-0"
                          onClick={() => toast.info(`Mengunduh ${doc.fileName}...`)}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>

                      <p className="text-xs text-slate-600">{doc.notes}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                        <span>
                          {doc.fileSizeLabel} · {doc.uploadedAt}
                        </span>
                      </div>
                      <HashText value={doc.sha256} />
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            <div className="min-h-[620px] lg:col-span-7">
              <PdfPreviewPane
                fileName={submission.documents[0]?.fileName ?? `${submission.code}.pdf`}
                title={submission.title}
                organizationName={submission.organizationName}
                code={submission.code}
                versions={submission.documents.map((d) => ({
                  id: d.id,
                  label: `${d.type} v${d.version}${d.isSigned ? ' (TTD)' : ''}`,
                }))}
                signatures={submission.signatures}
              />
            </div>
          </div>
        </TabsContent>

        {/* Tab 4: Timeline & TTD */}
        <TabsContent value="timeline">
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-4 w-4 text-[#1E3A8A]" />
                  Jejak Status &amp; Keputusan
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {submission.timeline.map((ev) => (
                  <div key={ev.id} className="relative border-l-2 border-slate-200 pl-4">
                    <span
                      className={`absolute -left-[7px] top-1 h-3 w-3 rounded-full border-2 border-white ${
                        ev.kind === 'SIGNATURE'
                          ? 'bg-emerald-600'
                          : ev.kind === 'REVIEW'
                            ? 'bg-amber-500'
                            : 'bg-[#1E3A8A]'
                      }`}
                    />
                    <p className="text-sm font-bold text-slate-900">{ev.title}</p>
                    <p className="text-xs text-slate-500">
                      {ev.actor} ({ev.role}) · {ev.timestamp}
                    </p>
                    {ev.note && (
                      <p className="mt-1.5 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-700">
                        &ldquo;{ev.note}&rdquo;
                      </p>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Rantai Stempel TTD QR Digital
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {submission.signatures.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Belum ada tanda tangan QR digital yang dibubuhkan pada pengajuan ini.
                  </p>
                ) : (
                  submission.signatures.map((sig) => (
                    <QrSignatureStamp
                      key={sig.id}
                      signatureId={sig.id}
                      stageLabel={
                        sig.stage === 'DEKANAT_PROPOSAL' ? 'Dekanat (Final)' : sig.stage
                      }
                      signerName={sig.signerName}
                      signerTitle={sig.signerTitle}
                      signedAt={sig.signedAt}
                      sha256={sig.sha256}
                      darkColor="#1E3A8A"
                      compact
                      allowDownload
                      showVerifyLink
                    />
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Cancel Dialog */}
      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Batalkan Pengajuan Kegiatan?"
        description="Membatalkan pengajuan akan mengubah status menjadi DIBATALKAN dan melepaskan penguncian slot gedung (HOLD/CONFIRMED) secara otomatis agar dapat digunakan ORMAWA lain."
        confirmLabel="Ya, Batalkan & Lepas Slot"
        variant="danger"
        onConfirm={async () => {
          if (backendConfigured && isAuthenticated) {
            const res = await fetch(`/api/submissions/${params.id}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'CANCEL' }),
            });
            if (!res.ok) {
              const data = await res.json();
              toast.error(data.error ?? 'Gagal membatalkan pengajuan');
              return;
            }
          }
          toast.success('Pengajuan berhasil dibatalkan & slot gedung dilepas');
        }}
      />
    </div>
  );
}
