'use client';

import {
  Building2,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  Printer,
  TrendingUp,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { KpiCard } from '@/components/shared/kpi-card';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SelectField } from '@/components/ui/input';
import { SUBMISSION_STATUS_MAP } from '@/lib/status';
import type { OrganizationItem, SubmissionItem } from '@/types/sipena';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const APPROVED_STATUSES = new Set([
  'DISETUJUI',
  'PELAKSANAAN',
  'MENUNGGU_VERIFIKASI_LPJ_SPJ',
  'REVISI_LPJ_SPJ',
  'SELESAI_ARSIP',
]);

function escapeCsvCell(val: string | number | undefined): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

export default function DekanatReportsPage() {
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [orgs, setOrgs] = useState<OrganizationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [orgFilter, setOrgFilter] = useState('ALL');
  const [areaFilter, setAreaFilter] = useState('ALL');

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
        if (Array.isArray(subData?.submissions)) setSubmissions(subData.submissions);
        if (Array.isArray(orgData?.organizations)) setOrgs(orgData.organizations);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return submissions.filter((s) => {
      const matchOrg = orgFilter === 'ALL' || s.organizationShort === orgFilter;
      const matchArea = areaFilter === 'ALL' || (s.campusArea ?? 'Daring') === areaFilter;
      return matchOrg && matchArea;
    });
  }, [submissions, orgFilter, areaFilter]);

  const approvedCount = useMemo(
    () => filtered.filter((s) => APPROVED_STATUSES.has(s.status)).length,
    [filtered],
  );
  const approvalRate = filtered.length > 0 ? Math.round((approvedCount / filtered.length) * 100) : 0;

  const lpjEligible = useMemo(
    () =>
      filtered.filter((s) =>
        ['PELAKSANAAN', 'MENUNGGU_VERIFIKASI_LPJ_SPJ', 'REVISI_LPJ_SPJ', 'SELESAI_ARSIP'].includes(
          s.status,
        ),
      ),
    [filtered],
  );
  const lpjCompliant = useMemo(
    () => lpjEligible.filter((s) => !s.lpjOverdue).length,
    [lpjEligible],
  );
  const lpjRate =
    lpjEligible.length > 0 ? Math.round((lpjCompliant / lpjEligible.length) * 100) : 100;

  const monthlyChart = useMemo(() => {
    const map = new Map<number, { month: string; total: number; approved: number }>();
    for (const s of filtered) {
      const dt = s.startAtIso ? new Date(s.startAtIso) : new Date();
      const m = dt.getMonth();
      const row = map.get(m) ?? { month: MONTH_NAMES[m] ?? 'Bulan', total: 0, approved: 0 };
      row.total += 1;
      if (APPROVED_STATUSES.has(s.status)) row.approved += 1;
      map.set(m, row);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([, val]) => val);
  }, [filtered]);

  const venueUsage = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of filtered) {
      if (s.eventMode === 'ONLINE' || s.status === 'DIBATALKAN') continue;
      map.set(s.venueName, (map.get(s.venueName) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({
        name: name.length > 20 ? `${name.slice(0, 18)}…` : name,
        fullName: name,
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [filtered]);

  const topVenue = venueUsage[0];

  const handleExportCsv = () => {
    if (filtered.length === 0) {
      toast.error('Tidak ada data kegiatan untuk diekspor');
      return;
    }
    const headers = ['Kode', 'Judul Kegiatan', 'ORMAWA', 'Tanggal', 'Gedung', 'Kampus', 'Peserta', 'Status'];
    const rows = [
      headers.join(','),
      ...filtered.map((s) =>
        [
          s.code,
          s.title,
          s.organizationShort,
          s.eventDateLabel,
          s.venueName,
          s.campusArea ?? 'Daring',
          s.targetParticipants,
          SUBMISSION_STATUS_MAP[s.status].label,
        ]
          .map(escapeCsvCell)
          .join(','),
      ),
    ];
    const blob = new Blob([`\uFEFF${rows.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-kegiatan-sipena-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Laporan CSV (${filtered.length} kegiatan) berhasil diunduh`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Laporan &amp; Rekapitulasi Kegiatan"
        description="Analisis statistik pemberkasan ORMAWA/UKM, okupansi gedung, dan ekspor laporan resmi Dekanat."
        actions={
          <>
            <Button variant="outline" onClick={handleExportCsv}>
              <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
              Ekspor CSV (Excel)
            </Button>
            <Button variant="primary" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Cetak / Simpan PDF
            </Button>
          </>
        }
      />

      <Card>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2">
          <SelectField value={orgFilter} onChange={(e) => setOrgFilter(e.target.value)}>
            <option value="ALL">Semua Organisasi / UKM</option>
            {orgs
              .filter((o) => o.status === 'ACTIVE')
              .map((o) => (
                <option key={o.id} value={o.shortName}>
                  {o.shortName} — {o.name}
                </option>
              ))}
          </SelectField>
          <SelectField value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)}>
            <option value="ALL">Semua Lokasi Kampus</option>
            <option value="Bukit">Kampus Bukit</option>
            <option value="Indralaya">Kampus Indralaya</option>
            <option value="Daring">Daring (Online)</option>
          </SelectField>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-14 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#1E3A8A]" />
          <span className="text-sm font-medium">Menghitung statistik laporan...</span>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="Total Pengajuan"
              value={filtered.length}
              hint="Sesuai filter aktif"
              icon={FileText}
              tone="primary"
            />
            <KpiCard
              label="Tingkat Pengesahan"
              value={`${approvalRate}%`}
              hint={`${approvedCount} dari ${filtered.length} disetujui`}
              icon={CheckCircle2}
              tone="success"
            />
            <KpiCard
              label="Kepatuhan LPJ/SPJ"
              value={`${lpjRate}%`}
              hint={`${lpjCompliant} tepat waktu`}
              icon={TrendingUp}
              tone="info"
            />
            <KpiCard
              label="Gedung Paling Aktif"
              value={topVenue ? topVenue.name : '—'}
              hint={topVenue ? `${topVenue.count} kegiatan tercatat` : 'Belum ada pemakaian'}
              icon={Building2}
              tone="warning"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Jumlah Pengajuan per Bulan</CardTitle>
                <CardDescription>Perbandingan total diajukan vs disetujui final</CardDescription>
              </CardHeader>
              <CardContent className="h-[260px]">
                {monthlyChart.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-xs text-slate-400">
                    Belum ada data bulanan.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyChart}>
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
                        width={30}
                        allowDecimals={false}
                      />
                      <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                      <Bar dataKey="total" name="Diajukan" fill="#93C5FD" radius={[5, 5, 0, 0]} />
                      <Bar dataKey="approved" name="Disetujui" fill="#1E3A8A" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Utilisasi Gedung &amp; Ruangan</CardTitle>
                <CardDescription>Total pemakaian ruangan tercatat tanpa bentrok</CardDescription>
              </CardHeader>
              <CardContent className="h-[260px]">
                {venueUsage.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-xs text-slate-400">
                    Belum ada pemakaian gedung.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={venueUsage.slice(0, 6)} layout="vertical" margin={{ left: 10 }}>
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
                        width={110}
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

          <Card className="overflow-hidden">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>Tabel Rekapitulasi Kegiatan ({filtered.length})</CardTitle>
              <Button variant="ghost" size="sm" onClick={handleExportCsv}>
                <Download className="h-3.5 w-3.5" />
                Unduh CSV
              </Button>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-y border-slate-200 bg-slate-50 font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Kode</th>
                    <th className="px-4 py-3">Judul Kegiatan</th>
                    <th className="px-4 py-3">ORMAWA</th>
                    <th className="px-4 py-3">Tanggal &amp; Gedung</th>
                    <th className="px-4 py-3">Peserta</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                        Belum ada data pengajuan sesuai filter.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-mono font-bold text-[#1E3A8A]">{s.code}</td>
                        <td className="px-4 py-3 font-semibold text-slate-900">{s.title}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline">{s.organizationShort}</Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {s.eventDateLabel} · {s.venueName}
                        </td>
                        <td className="px-4 py-3 font-semibold">{s.targetParticipants}</td>
                        <td className="px-5 py-3">
                          <StatusBadge status={s.status} compact />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
