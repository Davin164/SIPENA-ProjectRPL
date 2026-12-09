'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  FileCheck2,
  FileSpreadsheet,
  History,
  Loader2,
  ShieldCheck,
  Stamp,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { HashText } from '@/components/shared/hash-text';
import { KpiCard } from '@/components/shared/kpi-card';
import { PageHeader } from '@/components/shared/page-header';
import { SlotStatusBadge, StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ActivityLogItem, SubmissionItem, VenueItem } from '@/types/sipena';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const APPROVED_STATUSES = new Set([
  'DISETUJUI',
  'PELAKSANAAN',
  'MENUNGGU_VERIFIKASI_LPJ_SPJ',
  'REVISI_LPJ_SPJ',
  'SELESAI_ARSIP',
]);

export function DekanatDashboard() {
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [venues, setVenues] = useState<VenueItem[]>([]);
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/submissions', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch('/api/admin/venues', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch('/api/admin/logs', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ])
      .then(([subData, venueData, logData]) => {
        if (!active) return;
        if (Array.isArray(subData?.submissions)) setSubmissions(subData.submissions);
        if (Array.isArray(venueData?.venues)) setVenues(venueData.venues);
        if (Array.isArray(logData?.logs)) setLogs(logData.logs);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const readyForAuth = useMemo(
    () => submissions.filter((s) => s.status === 'REVIEW_DEKANAT'),
    [submissions],
  );
  const lpjQueue = useMemo(
    () => submissions.filter((s) => s.status === 'MENUNGGU_VERIFIKASI_LPJ_SPJ'),
    [submissions],
  );
  const signedDocs = useMemo(
    () => submissions.filter((s) => s.signatures.length > 0),
    [submissions],
  );
  const approvedTotal = useMemo(
    () => submissions.filter((s) => APPROVED_STATUSES.has(s.status)).length,
    [submissions],
  );
  const activeVenuesCount = useMemo(() => venues.filter((v) => v.isActive).length, [venues]);

  const monthlyChart = useMemo(() => {
    const map = new Map<number, { month: string; total: number; approved: number }>();
    for (const s of submissions) {
      const dt = s.startAtIso ? new Date(s.startAtIso) : new Date();
      const m = dt.getMonth();
      const entry = map.get(m) ?? { month: MONTH_NAMES[m] ?? 'Bulan', total: 0, approved: 0 };
      entry.total += 1;
      if (APPROVED_STATUSES.has(s.status)) entry.approved += 1;
      map.set(m, entry);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([, val]) => val);
  }, [submissions]);

  const statusPie = useMemo(() => {
    const inReview = submissions.filter((s) => s.status.startsWith('REVIEW_')).length;
    const inRevision = submissions.filter((s) => s.status.startsWith('REVISI_')).length;
    const approved = submissions.filter((s) =>
      ['DISETUJUI', 'PELAKSANAAN', 'MENUNGGU_VERIFIKASI_LPJ_SPJ'].includes(s.status),
    ).length;
    const archived = submissions.filter((s) => s.status === 'SELESAI_ARSIP').length;
    return [
      { name: 'Ditelaah', value: inReview, color: '#2563EB' },
      { name: 'Revisi', value: inRevision, color: '#F59E0B' },
      { name: 'Disetujui', value: approved, color: '#10B981' },
      { name: 'Arsip', value: archived, color: '#64748B' },
    ];
  }, [submissions]);

  const venueUsage = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of submissions) {
      if (s.eventMode === 'ONLINE' || s.status === 'DIBATALKAN') continue;
      counts.set(s.venueName, (counts.get(s.venueName) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({
        name: name.length > 18 ? `${name.slice(0, 16)}…` : name,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [submissions]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Dekanat Fasilkom"
        description="Ringkasan eksekutif pemberkasan, pengesahan final, verifikasi LPJ/SPJ, dan okupansi gedung TA 2026/2027."
        badge={
          <Badge variant="primary">
            <ShieldCheck className="h-3.5 w-3.5" />
            Otoritas Pengesahan Final
          </Badge>
        }
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/dekanat/laporan">Rekap &amp; Ekspor</Link>
            </Button>
            <Button variant="primary" asChild>
              <Link href="/telaah">
                <Stamp className="h-4 w-4" />
                Antrean Pengesahan ({readyForAuth.length})
              </Link>
            </Button>
          </>
        }
      />

      {/* 4 Executive KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Siap Otorisasi Final"
          value={readyForAuth.length}
          hint="TTD Pembina & BEM sudah lengkap"
          icon={Stamp}
          tone="royal"
        />
        <KpiCard
          label="Verifikasi LPJ / SPJ"
          value={lpjQueue.length}
          hint="Langsung masuk pasca-kegiatan"
          icon={FileSpreadsheet}
          tone="info"
        />
        <KpiCard
          label="Total Event TA 2026/2027"
          value={submissions.length}
          hint={`${approvedTotal} disetujui & arsip, 0 bentrok`}
          icon={FileCheck2}
          tone="success"
        />
        <KpiCard
          label="Gedung Aktif Terpantau"
          value={activeVenuesCount}
          hint="Kampus Bukit & Indralaya"
          icon={Building2}
          tone="primary"
        />
      </div>

      {/* Priority Authorization + LPJ Cards */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Daftar Siap Otorisasi Final Dekanat</CardTitle>
              <CardDescription>
                Buka detail berkas untuk meninjau, meminta revisi, atau membubuhkan stempel TTD QR
                pengesahan akhir.
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/telaah">
                Semua <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <div className="flex items-center justify-center py-10 text-slate-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                <span className="text-xs">Memuat antrean pengesahan...</span>
              </div>
            ) : readyForAuth.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Tidak ada proposal yang menunggu pengesahan Dekanat saat ini.
              </p>
            ) : (
              readyForAuth.map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-[12px] border border-violet-200 bg-violet-50/40 p-4"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-[#1E3A8A]">
                          {sub.code}
                        </span>
                        <Badge variant="primary">{sub.organizationShort}</Badge>
                        <Badge variant="success" className="text-[10px]">
                          <CheckCircle2 className="h-3 w-3" /> Pembina ✓
                        </Badge>
                        <Badge variant="success" className="text-[10px]">
                          <CheckCircle2 className="h-3 w-3" /> BEM ✓
                        </Badge>
                      </div>
                      <p className="text-base font-extrabold text-slate-900">{sub.title}</p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5" />
                          {sub.eventDateLabel} · {sub.eventTimeLabel}
                        </span>
                        <span>{sub.venueName}</span>
                        <SlotStatusBadge status={sub.slotStatus} />
                      </div>
                    </div>
                    <Button variant="primary" className="shrink-0" asChild>
                      <Link href={`/telaah/${sub.id}`}>Telaah &amp; Sahkan →</Link>
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Antrean Verifikasi LPJ / SPJ</CardTitle>
              <CardDescription>Laporan pertanggungjawaban pasca-kegiatan ORMAWA.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dekanat/lpj">Semua →</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {lpjQueue.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Tidak ada berkas LPJ/SPJ yang menunggu verifikasi.
              </p>
            ) : (
              lpjQueue.map((sub) => (
                <div key={sub.id} className="rounded-[12px] border border-sky-200 bg-sky-50/40 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="primary">{sub.organizationShort}</Badge>
                    <StatusBadge status={sub.status} compact />
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-900">{sub.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {sub.code} · {sub.documents.length} berkas PDF terlampir
                  </p>
                  <div className="mt-3">
                    <Button variant="outline" size="sm" className="w-full bg-white" asChild>
                      <Link href={`/dekanat/lpj/${sub.id}`}>Periksa LPJ &amp; SPJ →</Link>
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Analytics Row (Live Recharts from DB) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Tren Pengajuan vs Disetujui</CardTitle>
            <CardDescription>Rekap bulanan langsung dari database pengajuan</CardDescription>
          </CardHeader>
          <CardContent className="h-[250px] pt-2">
            {monthlyChart.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                Belum ada data grafik bulanan.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyChart} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                    width={28}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="total" name="Diajukan" fill="#93C5FD" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="approved" name="Disetujui" fill="#1E3A8A" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Distribusi Status</CardTitle>
            <CardDescription>Komposisi {submissions.length} berkas</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <div className="h-[170px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPie}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={72}
                    paddingAngle={3}
                  >
                    {statusPie.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 grid w-full grid-cols-2 gap-x-2 gap-y-1 text-[11px]">
              {statusPie.map((item) => (
                <div key={item.name} className="flex items-center gap-1.5 text-slate-600">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate">{item.name}</span>
                  <span className="ml-auto font-bold text-slate-900">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Okupansi Gedung Fasilkom</CardTitle>
            <CardDescription>Jumlah kegiatan per ruangan</CardDescription>
          </CardHeader>
          <CardContent className="h-[250px] pt-2">
            {venueUsage.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                Belum ada pemakaian gedung tercatat.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={venueUsage} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={105}
                    tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                  <Bar
                    dataKey="count"
                    name="Kegiatan"
                    fill="#F59E0B"
                    radius={[0, 6, 6, 0]}
                    barSize={18}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Document Registry & Append-Only Audit Log */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Buku Registrasi Pengesahan Digital</CardTitle>
              <CardDescription>Dokumen bertanda tangan beserta sidik jari SHA-256.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dekanat/pengajuan">Semua Berkas →</Link>
            </Button>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            {signedDocs.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Belum ada dokumen yang ditandatangani.
              </p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="pb-2.5 font-semibold">Kode &amp; Kegiatan</th>
                    <th className="pb-2.5 font-semibold">TTD</th>
                    <th className="pb-2.5 font-semibold">SHA-256</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {signedDocs.slice(0, 5).map((doc) => {
                    const lastSig = doc.signatures[doc.signatures.length - 1];
                    return (
                      <tr key={doc.id}>
                        <td className="py-3 pr-3">
                          <p className="font-mono font-bold text-[#1E3A8A]">{doc.code}</p>
                          <p className="font-semibold text-slate-900">{doc.title}</p>
                        </td>
                        <td className="py-3 pr-3">
                          <Badge variant="success">{doc.signatures.length} / 3</Badge>
                        </td>
                        <td className="py-3">{lastSig && <HashText value={lastSig.sha256} />}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2">
                <History className="h-4 w-4 text-[#1E3A8A]" />
                Log Aktivitas Ringkas
              </CardTitle>
              <CardDescription>Rekam jejak append-only terbaru sistem.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dekanat/log-aktivitas">Lengkap →</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {logs.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">Belum ada aktivitas tercatat.</p>
            ) : (
              logs.slice(0, 5).map((log) => (
                <div key={log.id} className="border-l-2 border-[#1E3A8A]/30 pl-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{log.actor}</span>
                    <span className="font-mono text-[10px] text-slate-400">{log.code}</span>
                  </div>
                  <p className="mt-0.5 text-slate-600">{log.description}</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">{log.time}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
