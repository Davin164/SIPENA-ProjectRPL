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
  Loader2,
  RotateCcw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { KpiCard } from '@/components/shared/kpi-card';
import { PageHeader } from '@/components/shared/page-header';
import { SlotStatusBadge, StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { OrganizationItem, SubmissionItem } from '@/types/sipena';

export function PembinaDashboard() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [myOrgs, setMyOrgs] = useState<OrganizationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/submissions', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch('/api/admin/organizations', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ])
      .then(([subData, orgData]) => {
        if (!active) return;
        if (Array.isArray(subData?.submissions)) {
          setSubmissions(subData.submissions);
        }
        if (Array.isArray(orgData?.organizations)) {
          const allOrgs = orgData.organizations as OrganizationItem[];
          setMyOrgs(allOrgs.filter((o) => o.pembinaId === user?.id));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const waitingQueue = submissions.filter((s) => s.status === 'REVIEW_PEMBINA');
  const revisionCount = submissions.filter((s) => s.status === 'REVISI_PEMBINA').length;
  const historyList = submissions.filter((s) =>
    s.signatures.some((sig) => sig.stage === 'PEMBINA'),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Dosen Pembina"
        description={`Penelaah Tahap 1 · ${user?.name ?? 'Dosen Pembina'}`}
        badge={
          <Badge variant="success">
            <ShieldCheck className="h-3.5 w-3.5" />
            Stempel QR Aktif
          </Badge>
        }
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/profil">Kelola Stempel QR</Link>
            </Button>
            <Button variant="primary" asChild>
              <Link href="/telaah">
                <ClipboardCheck className="h-4 w-4" />
                Buka Antrean Telaah
              </Link>
            </Button>
          </>
        }
      />

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Menunggu Telaah Saya"
          value={waitingQueue.length}
          hint="Prioritas untuk ditinjau & TTD"
          icon={Clock}
          tone="warning"
        />
        <KpiCard
          label="Sudah Ditandatangani"
          value={historyList.length}
          hint="Diteruskan ke tahap BEM"
          icon={FileSignature}
          tone="success"
        />
        <KpiCard
          label="Sedang Direvisi ORMAWA"
          value={revisionCount}
          hint="Menunggu unggah revisi PDF"
          icon={RotateCcw}
          tone="info"
        />
        <KpiCard
          label="Organisasi Binaan"
          value={myOrgs.length}
          hint={myOrgs.map((o) => o.shortName).join(', ') || 'Belum ditugaskan'}
          icon={Users}
          tone="primary"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Antrean Menunggu Telaah &amp; TTD Pembina</CardTitle>
              <CardDescription>
                Tinjau dokumen PDF, berikan catatan, dan sematkan stempel TTD QR sebelum meneruskan
                ke BEM.
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/telaah">
                Semua Antrean
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <div className="flex items-center justify-center py-10 text-slate-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                <span className="text-xs">Memuat antrean telaah...</span>
              </div>
            ) : waitingQueue.length === 0 ? (
              <div className="rounded-[10px] border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                Tidak ada proposal yang menunggu telaah Dosen Pembina saat ini.
              </div>
            ) : (
              waitingQueue.map((sub) => (
                <div
                  key={sub.id}
                  className="flex flex-col justify-between gap-4 rounded-[12px] border border-amber-200 bg-amber-50/30 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#1E3A8A]">{sub.code}</span>
                      <Badge variant="primary">{sub.organizationShort}</Badge>
                      <StatusBadge status={sub.status} compact />
                    </div>
                    <p className="text-base font-extrabold text-slate-900">{sub.title}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {sub.eventDateLabel} · {sub.eventTimeLabel}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5" />
                        {sub.venueName}
                      </span>
                      <SlotStatusBadge status={sub.slotStatus} />
                    </div>
                  </div>
                  <Button variant="primary" className="shrink-0" asChild>
                    <Link href={`/telaah/${sub.id}`}>Mulai Telaah →</Link>
                  </Button>
                </div>
              ))
            )}

            {historyList.length > 0 && (
              <div className="pt-3">
                <p className="mb-2.5 text-xs font-bold uppercase tracking-wide text-slate-400">
                  Riwayat Proposal yang Sudah Anda Tandatangani
                </p>
                <div className="space-y-2">
                  {historyList.slice(0, 5).map((sub) => (
                    <Link
                      key={sub.id}
                      href={`/telaah/${sub.id}`}
                      className="flex items-center justify-between gap-3 rounded-[10px] border border-slate-200 px-3.5 py-2.5 text-xs transition-colors hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-slate-900">
                          {sub.code} · {sub.title}
                        </p>
                        <p className="text-slate-500">
                          {sub.organizationShort} · {sub.eventDateLabel}
                        </p>
                      </div>
                      <StatusBadge status={sub.status} compact className="shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Organisasi Binaan Anda</CardTitle>
            <CardDescription>Daftar ORMAWA/UKM yang ditetapkan oleh Dekanat.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {myOrgs.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-500">
                Belum ada organisasi binaan yang ditugaskan.
              </p>
            ) : (
              myOrgs.map((org) => (
                <div key={org.id} className="rounded-[10px] border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between">
                    <Badge variant="primary">{org.shortName}</Badge>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Aktif
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-900">{org.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{org.email}</p>
                  <p className="mt-2 text-xs font-semibold text-[#1E3A8A]">
                    {org.submissionsCount} pengajuan TA 2026/2027
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
