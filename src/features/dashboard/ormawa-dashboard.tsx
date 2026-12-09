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
  Loader2,
  Lock,
  MapPin,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { KpiCard } from '@/components/shared/kpi-card';
import { PageHeader } from '@/components/shared/page-header';
import { MiniStageStepper } from '@/components/shared/stage-stepper';
import { SlotStatusBadge, StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { SubmissionItem, VenueSlotItem } from '@/types/sipena';

export function OrmawaDashboard() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [slots, setSlots] = useState<VenueSlotItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/submissions', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch('/api/calendar', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ])
      .then(([subData, calData]) => {
        if (!active) return;
        if (Array.isArray(subData?.submissions)) {
          setSubmissions(subData.submissions);
        }
        if (Array.isArray(calData?.slots)) {
          setSlots(
            calData.slots.map(
              (s: {
                id: string;
                venueId: string;
                venueName: string;
                startAt: string;
                endAt: string;
                slotType: 'HOLD' | 'CONFIRMED' | 'BLOCK' | 'RELEASED';
                title: string;
                organizationShort: string;
                submissionId: string | null;
              }) => {
                const start = new Date(s.startAt);
                const end = new Date(s.endAt);
                const date = start.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
                const startHour = Number(
                  start.toLocaleTimeString('en-GB', {
                    hour: '2-digit',
                    hour12: false,
                    timeZone: 'Asia/Jakarta',
                  }),
                );
                const endHour = Number(
                  end.toLocaleTimeString('en-GB', {
                    hour: '2-digit',
                    hour12: false,
                    timeZone: 'Asia/Jakarta',
                  }),
                );
                return {
                  id: s.id,
                  venueId: s.venueId,
                  venueName: s.venueName,
                  date,
                  startHour,
                  endHour,
                  timeLabel: `${String(startHour).padStart(2, '0')}.00 – ${String(endHour).padStart(2, '0')}.00 WIB`,
                  status: s.slotType,
                  title: s.title,
                  organizationShort: s.organizationShort,
                  submissionId: s.submissionId ?? undefined,
                };
              },
            ),
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const revisionItem = submissions.find((s) => s.status.startsWith('REVISI_'));
  const overdueLpj = submissions.find((s) => s.lpjOverdue);
  const inProgressCount = submissions.filter((s) =>
    ['REVIEW_PEMBINA', 'REVIEW_BEM', 'REVIEW_DEKANAT'].includes(s.status),
  ).length;
  const revisionCount = submissions.filter((s) => s.status.startsWith('REVISI_')).length;
  const activeLpjCount = submissions.filter((s) =>
    ['PELAKSANAAN', 'MENUNGGU_VERIFIKASI_LPJ_SPJ', 'REVISI_LPJ_SPJ'].includes(s.status),
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Organisasi / UKM"
        description={`${user?.organizationName ?? 'Pengurus ORMAWA/UKM Fasilkom Unsri'} · Periode TA 2026/2027`}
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
      {(revisionItem || overdueLpj) && (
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
                    {revisionItem.revisionDeadlineDays !== undefined && (
                      <Badge variant="warning">Sisa {revisionItem.revisionDeadlineDays} hari</Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs font-semibold text-amber-900">
                    {revisionItem.title}
                  </p>
                  {revisionItem.latestRevisionNote && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-amber-800">
                      Catatan {revisionItem.latestRevisionNote.stage}:{' '}
                      {revisionItem.latestRevisionNote.note}
                    </p>
                  )}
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
      )}

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Pengajuan"
          value={submissions.length}
          hint="Sepanjang TA 2026/2027"
          icon={FileText}
          tone="primary"
        />
        <KpiCard
          label="Sedang Diproses"
          value={inProgressCount}
          hint="Ditelaah Pembina / BEM / Dekanat"
          icon={Clock}
          tone="info"
        />
        <KpiCard
          label="Perlu Revisi"
          value={revisionCount}
          hint="Slot HOLD masih aman terkunci"
          icon={RotateCcw}
          tone="warning"
        />
        <KpiCard
          label="LPJ / SPJ Aktif"
          value={activeLpjCount}
          hint="Pelaksanaan & verifikasi LPJ/SPJ"
          icon={FolderClock}
          tone="royal"
        />
      </div>

      {/* Main Content Split */}
      <div className="grid gap-6 lg:grid-cols-12">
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
            {loading ? (
              <div className="flex items-center justify-center py-10 text-slate-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                <span className="text-xs">Memuat pengajuan...</span>
              </div>
            ) : submissions.length === 0 ? (
              <div className="rounded-[10px] border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
                Belum ada pengajuan kegiatan. Klik <strong>Ajukan Event Baru</strong> untuk memulai.
              </div>
            ) : (
              submissions.slice(0, 6).map((sub) => (
                <Link
                  key={sub.id}
                  href={`/pengajuan/${sub.id}`}
                  className="block rounded-[10px] border border-slate-200 p-4 transition-all hover:border-[#1E3A8A]/40 hover:bg-slate-50/70"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#1E3A8A]">
                          {sub.code}
                        </span>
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
                      <span className="text-[11px] text-slate-400">
                        Diperbarui {sub.updatedAtLabel}
                      </span>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        {/* Right: Locked Venue Slots & Quick Guide */}
        <div className="space-y-6 lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#1E3A8A]" />
                Slot Gedung Terkunci Terdekat
              </CardTitle>
              <CardDescription>
                Pantau jadwal ruangan aktif agar pengajuan Anda bebas bentrok.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {slots.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-500">
                  Belum ada slot gedung yang dikunci.
                </p>
              ) : (
                slots.slice(0, 4).map((slot) => (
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
                      {slot.organizationShort} · {slot.date} ({slot.timeLabel})
                    </p>
                  </div>
                ))
              )}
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
