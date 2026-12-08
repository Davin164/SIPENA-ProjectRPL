'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSignature,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { KpiCard } from '@/components/shared/kpi-card';
import { PageHeader } from '@/components/shared/page-header';
import { SlotStatusBadge, StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SAMPLE_SUBMISSIONS } from '@/lib/sample-data';

export function BemDashboard() {
  const bemQueue = SAMPLE_SUBMISSIONS.filter((s) => s.status === 'REVIEW_BEM');
  const bemRevisions = SAMPLE_SUBMISSIONS.filter((s) => s.status === 'REVISI_BEM');
  const forwardedToDekanat = SAMPLE_SUBMISSIONS.filter(
    (s) => s.status === 'REVIEW_DEKANAT' || s.status === 'DISETUJUI',
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard BEM KM Fasilkom"
        description="Penelaah Tahap 2 Lintas ORMAWA/UKM · Pastikan keselarasan agenda fakultas sebelum ke Dekanat."
        badge={
          <Badge variant="info">
            <ShieldCheck className="h-3.5 w-3.5" />
            TTD Tahap 2 Aktif
          </Badge>
        }
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/kalender">
                <CalendarDays className="h-4 w-4" />
                Kalender Gedung
              </Link>
            </Button>
            <Button variant="primary" asChild>
              <Link href="/telaah">
                <ClipboardCheck className="h-4 w-4" />
                Buka Antrean BEM
              </Link>
            </Button>
          </>
        }
      />

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Menunggu Telaah BEM"
          value={bemQueue.length}
          hint="TTD Dosen Pembina sudah lengkap"
          icon={Clock}
          tone="info"
        />
        <KpiCard
          label="Sedang Direvisi ORMAWA"
          value={bemRevisions.length}
          hint="Menunggu perbaikan berkas"
          icon={RotateCcw}
          tone="warning"
        />
        <KpiCard
          label="Diteruskan ke Dekanat"
          value={forwardedToDekanat.length}
          hint="TTD Pembina & BEM selesai"
          icon={FileSignature}
          tone="success"
        />
        <KpiCard
          label="Kegiatan Bulan Ini"
          value={6}
          hint="Seluruh ORMAWA/UKM Fasilkom"
          icon={CalendarDays}
          tone="primary"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Queue */}
        <Card className="lg:col-span-8">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Proposal Siap Telaah BEM</CardTitle>
              <CardDescription>
                Setiap berkas di antrean ini telah melalui persetujuan dan tanda tangan digital
                Dosen Pembina.
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/telaah">
                Lihat Semua
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {bemQueue.map((sub) => (
              <div
                key={sub.id}
                className="rounded-[12px] border border-sky-200 bg-sky-50/40 p-4"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#1E3A8A]">{sub.code}</span>
                      <Badge variant="primary">{sub.organizationShort}</Badge>
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" />
                        TTD Pembina ✓
                      </Badge>
                      <SlotStatusBadge status={sub.slotStatus} />
                    </div>
                    <p className="text-base font-extrabold text-slate-900">{sub.title}</p>
                    <p className="text-xs text-slate-600">
                      Catatan Pembina: &ldquo;{sub.pembinaNote}&rdquo;
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {sub.eventDateLabel} · {sub.eventTimeLabel}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5" />
                        {sub.venueName}
                      </span>
                    </div>
                  </div>
                  <Button variant="primary" className="shrink-0" asChild>
                    <Link href={`/telaah/${sub.id}`}>Telaah &amp; TTD →</Link>
                  </Button>
                </div>
              </div>
            ))}

            {/* Revision Tracker */}
            {bemRevisions.length > 0 && (
              <div className="pt-3">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                  Menunggu Revisi dari ORMAWA
                </p>
                {bemRevisions.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/telaah/${sub.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-amber-200 bg-amber-50/40 p-3.5 text-xs transition-colors hover:bg-amber-50"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {sub.code} · {sub.title}
                      </p>
                      <p className="mt-0.5 text-amber-800">
                        {sub.organizationShort} · Sisa {sub.revisionDeadlineDays} hari revisi
                      </p>
                    </div>
                    <StatusBadge status={sub.status} compact />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right: Forwarded Status */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Progres Pasca-BEM</CardTitle>
            <CardDescription>Proposal yang telah diteruskan ke tahap Dekanat.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {forwardedToDekanat.map((sub) => (
              <Link
                key={sub.id}
                href={`/telaah/${sub.id}`}
                className="block rounded-[10px] border border-slate-200 p-3 transition-colors hover:bg-slate-50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-[#1E3A8A]">{sub.code}</span>
                  <StatusBadge status={sub.status} compact />
                </div>
                <p className="mt-1.5 text-xs font-bold text-slate-900">{sub.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {sub.organizationShort} · {sub.eventDateLabel}
                </p>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
