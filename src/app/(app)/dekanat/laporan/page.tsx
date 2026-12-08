'use client';

import {
  Building2,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  History,
  TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  SAMPLE_MONTHLY_CHART,
  SAMPLE_ORGANIZATIONS,
  SAMPLE_SUBMISSIONS,
  SAMPLE_VENUE_USAGE,
} from '@/lib/sample-data';
import { previewToastMessage } from '@/lib/utils';

const EXPORT_HISTORY = [
  {
    id: 'exp-1',
    fileName: 'Rekap-Event-Fasilkom-Ganjil-2026.pdf',
    format: 'PDF',
    period: 'Semester Ganjil 2026/2027',
    generatedBy: 'Dr. Wakil Dekan III Kemahasiswaan',
    createdAt: '7 Des 2026 · 16.40 WIB',
  },
  {
    id: 'exp-2',
    fileName: 'Okupansi-Gedung-Fasilkom-Nov-2026.xlsx',
    format: 'Excel',
    period: 'November 2026',
    generatedBy: 'Dr. Wakil Dekan III Kemahasiswaan',
    createdAt: '1 Des 2026 · 10.15 WIB',
  },
];

export default function DekanatReportsPage() {
  const [period, setPeriod] = useState('2026-2027');
  const [orgFilter, setOrgFilter] = useState('ALL');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Laporan &amp; Rekapitulasi Kegiatan"
        description="Analisis statistik pemberkasan ORMAWA/UKM, okupansi gedung, dan ekspor laporan resmi Dekanat."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => toast.success(previewToastMessage('Ekspor Laporan Excel (.xlsx)'))}
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
              Ekspor Excel
            </Button>
            <Button
              variant="primary"
              onClick={() => toast.success(previewToastMessage('Ekspor Laporan Resmi PDF'))}
            >
              <Download className="h-4 w-4" />
              Ekspor PDF
            </Button>
          </>
        }
      />

      {/* Filter Bar */}
      <Card>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-3">
          <SelectField value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="2026-2027">Tahun Akademik 2026/2027</option>
            <option value="2026-ganjil">Semester Ganjil 2026/2027</option>
            <option value="2027-genap">Semester Genap 2026/2027</option>
          </SelectField>
          <SelectField value={orgFilter} onChange={(e) => setOrgFilter(e.target.value)}>
            <option value="ALL">Semua Organisasi / UKM</option>
            {SAMPLE_ORGANIZATIONS.filter((o) => o.status === 'ACTIVE').map((o) => (
              <option key={o.id} value={o.shortName}>
                {o.shortName} — {o.name}
              </option>
            ))}
          </SelectField>
          <SelectField defaultValue="ALL">
            <option value="ALL">Semua Gedung Fasilkom</option>
            <option value="BUKIT">Kampus Bukit</option>
            <option value="INDRALAYA">Kampus Indralaya</option>
          </SelectField>
        </CardContent>
      </Card>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Total Pengajuan" value={47} hint="Seluruh ORMAWA TA 2026/2027" icon={FileText} tone="primary" />
        <KpiCard label="Tingkat Pengesahan" value="89%" hint="Rata-rata selesai dalam 3,2 hari" icon={CheckCircle2} tone="success" />
        <KpiCard label="Kepatuhan LPJ/SPJ" value="92%" hint="Dikumpulkan tepat waktu" icon={TrendingUp} tone="info" />
        <KpiCard label="Gedung Paling Aktif" value="Aula Bukit" hint="14 kegiatan terkonfirmasi" icon={Building2} tone="warning" />
      </div>

      <Tabs defaultValue="ringkasan">
        <TabsList>
          <TabsTrigger value="ringkasan">Ringkasan &amp; Grafik</TabsTrigger>
          <TabsTrigger value="riwayat">Riwayat Ekspor ({EXPORT_HISTORY.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="ringkasan" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Jumlah Pengajuan per Bulan</CardTitle>
                <CardDescription>Perbandingan total diajukan vs disetujui final</CardDescription>
              </CardHeader>
              <CardContent className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={SAMPLE_MONTHLY_CHART}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} width={30} />
                    <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                    <Bar dataKey="total" name="Diajukan" fill="#93C5FD" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="approved" name="Disetujui" fill="#1E3A8A" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Utilisasi Gedung &amp; Ruangan</CardTitle>
                <CardDescription>Total pemakaian terkonfirmasi tanpa bentrok</CardDescription>
              </CardHeader>
              <CardContent className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={SAMPLE_VENUE_USAGE} layout="vertical" margin={{ left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={96}
                      tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                    <Bar dataKey="count" name="Kegiatan" fill="#F59E0B" radius={[0, 6, 6, 0]} barSize={18} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Tabel Rekapitulasi Kegiatan</CardTitle>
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
                  {SAMPLE_SUBMISSIONS.filter(
                    (s) => orgFilter === 'ALL' || s.organizationShort === orgFilter,
                  ).map((s) => (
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
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="riwayat">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-4 w-4 text-[#1E3A8A]" />
                Riwayat Unduhan &amp; Ekspor Laporan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {EXPORT_HISTORY.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-slate-200 p-4 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant={item.format === 'PDF' ? 'primary' : 'success'}>
                        {item.format}
                      </Badge>
                      <span className="font-bold text-slate-900">{item.fileName}</span>
                    </div>
                    <p className="mt-1 text-slate-500">
                      {item.period} · Dibuat oleh {item.generatedBy} · {item.createdAt}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toast.info(previewToastMessage(`Unduh ulang ${item.fileName}`))}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Unduh Ulang
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
