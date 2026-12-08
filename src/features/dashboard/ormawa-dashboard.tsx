'use client';

import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  FilePlus2,
  FileText,
  FolderClock,
  Lock,
  MapPin,
  RotateCcw,
} from 'lucide-react';
import { KpiCard } from '@/components/shared/kpi-card';
import { PageHeader } from '@/components/shared/page-header';
import { MiniStageStepper } from '@/components/shared/stage-stepper';
import { SlotStatusBadge, StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SAMPLE_SUBMISSIONS, SAMPLE_VENUE_SLOTS } from '@/lib/sample-data';

export function OrmawaDashboard() {
  const mySubmissions = SAMPLE_SUBMISSIONS.filter((s) => s.organizationShort === 'HIMSI');
  const revisionItem = mySubmissions.find((s) => s.status.startsWith('REVISI_'));
  const overdueLpj = mySubmissions.find((s) => s.lpjOverdue);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Organisasi / UKM"
        description="Himpunan Mahasiswa Sistem Informasi (HIMSI) · Periode Ganjil/Genap TA 2026/2027"
        badge={<Badge variant="primary">Periode Pengajuan Dibuka</Badge>}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/kalender">
                <CalendarDays className="h-4 w-4" />
                Cek Slot Gedung
              </Link>
            </Button>
            <Button variant="primary" asChild>
              <Link href="/pengajuan/baru">
                <FilePlus2 className="h-4 w-4" />
                Ajukan Event Baru
              </Link>
            </Button>
          </>
        }
      />

      {/* Action Required Alerts */}
      <div className="grid gap-4 lg:grid-cols-2">
        {revisionItem && (
          <div className="flex flex-col justify-between gap-3 rounded-[12px] border border-amber-300 bg-amber-50/80 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                <RotateCcw className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-extrabold text-amber-950">Proposal Perlu Revisi</p>
                  <Badge variant="warning">Sisa {revisionItem.revisionDeadlineDays} hari</Badge>
                </div>
                <p className="mt-0.5 text-xs font-semibold text-amber-900">{revisionItem.title}</p>
                <p className="mt-0.5 line-clamp-1 text-xs text-amber-800">
                  Catatan {revisionItem.latestRevisionNote?.stage}:{' '}
                  {revisionItem.latestRevisionNote?.note}
                </p>
              </div>
            </div>
            <Button variant="accent" size="sm" className="shrink-0" asChild>
              <Link href={`/pengajuan/${revisionItem.id}/edit`}>Perbaiki →</Link>
            </Button>
          </div>
        )}

        {overdueLpj && (
          <div className="flex flex-col justify-between gap-3 rounded-[12px] border border-red-200 bg-red-50/80 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-extrabold text-red-950">LPJ / SPJ Belum Diunggah</p>
                  <Badge variant="danger">Lewat Tenggat</Badge>
                </div>
                <p className="mt-0.5 text-xs font-semibold text-red-900">{overdueLpj.title}</p>
                <p className="mt-0.5 text-xs text-red-700">
                  Tenggat: {overdueLpj.lpjDeadlineLabel} · Kirim langsung ke Dekanat.
                </p>
              </div>
            </div>
            <Button variant="danger" size="sm" className="shrink-0" asChild>
              <Link href={`/pengajuan/${overdueLpj.id}/lpj`}>Unggah LPJ →</Link>
            </Button>
          </div>
        )}
      </div>

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Pengajuan"
          value={mySubmissions.length}
          hint="Sepanjang TA 2026/2027"
          icon={FileText}
          tone="primary"
        />
        <KpiCard
          label="Sedang Diproses"
          value={2}
          hint="Ditelaah Pembina / BEM / Dekanat"
          icon={Clock}
          tone="info"
        />
        <KpiCard
          label="Perlu Revisi"
          value={1}
          hint="Slot HOLD masih aman terkunci"
          icon={RotateCcw}
          tone="warning"
        />
        <KpiCard
          label="LPJ / SPJ Aktif"
          value={2}
          hint="1 menunggu verifikasi, 1 belum unggah"
          icon={FolderClock}
          tone="royal"
        />
      </div>

      {/* Main Content Split */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Recent Submissions */}
        <Card className="lg:col-span-8">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Pengajuan Kegiatan Terbaru</CardTitle>
              <CardDescription>
                Pantau progres 4 tahap utama: Pembina (P), BEM (B), Dekanat (D), LPJ (L).
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/pengajuan">
                Lihat Semua
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {mySubmissions.map((sub) => (
              <Link
                key={sub.id}
                href={`/pengajuan/${sub.id}`}
                className="block rounded-[10px] border border-slate-200 p-4 transition-all hover:border-[#1E3A8A]/40 hover:bg-slate-50/70"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#1E3A8A]">{sub.code}</span>
                      <StatusBadge status={sub.status} compact />
                      <SlotStatusBadge status={sub.slotStatus} />
                    </div>
                    <p className="truncate text-sm font-bold text-slate-900">{sub.title}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {sub.eventDateLabel} · {sub.eventTimeLabel}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {sub.venueName}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <MiniStageStepper status={sub.status} />
                    <span className="text-[11px] text-slate-400">Diperbarui {sub.updatedAtLabel}</span>
                  </div>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        {/* Right: Locked Venue Slots & Quick Guide */}
        <div className="space-y-6 lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#1E3A8A]" />
                Status Kunci Gedung (18 Des 2026)
              </CardTitle>
              <CardDescription>Snapshot slot terpakai agar Anda terhindar dari bentrok.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {SAMPLE_VENUE_SLOTS.slice(0, 4).map((slot) => (
                <div
                  key={slot.id}
                  className="rounded-[10px] border border-slate-200 bg-slate-50/70 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{slot.venueName}</span>
                    <SlotStatusBadge status={slot.status} />
                  </div>
                  <p className="mt-1 font-medium text-slate-700">{slot.title}</p>
                  <p className="mt-0.5 text-slate-500">
                    {slot.organizationShort} · {slot.timeLabel}
                  </p>
                </div>
              ))}
              <Button variant="outline" size="sm" className="w-full" asChild>
                <Link href="/kalender">Buka Kalender Lengkap →</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-blue-200 bg-blue-50/60">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#1E3A8A]">
                <CheckCircle2 className="h-4 w-4" />
                Checklist Sebelum Mengajukan
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
                <li>• Proposal dikemas dalam 1 berkas PDF (maks. 10 MB).</li>
                <li>• Cek ketersediaan gedung di tab Jadwal agar tidak bentrok.</li>
                <li>• Revisi maksimal 14 hari sebelum slot HOLD dilepas otomatis.</li>
                <li>• LPJ &amp; SPJ wajib diunggah pasca-kegiatan langsung ke Dekanat.</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
