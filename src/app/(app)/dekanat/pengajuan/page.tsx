'use client';

import Link from 'next/link';
import { Download, Loader2, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import { MiniStageStepper } from '@/components/shared/stage-stepper';
import { SlotStatusBadge, StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, SelectField } from '@/components/ui/input';
import { SUBMISSION_STATUS_MAP, type SubmissionStatus } from '@/lib/status';
import type { OrganizationItem, SubmissionItem } from '@/types/sipena';

function escapeCsvCell(val: string | number | undefined): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function DekanatAllSubmissionsPage() {
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [orgs, setOrgs] = useState<OrganizationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [orgFilter, setOrgFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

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
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.venueName.toLowerCase().includes(q);
      const matchOrg = orgFilter === 'ALL' || s.organizationShort === orgFilter;
      const matchStatus = statusFilter === 'ALL' || s.status === statusFilter;
      return matchQ && matchOrg && matchStatus;
    });
  }, [submissions, query, orgFilter, statusFilter]);

  const handleDownloadCsv = () => {
    if (filtered.length === 0) {
      toast.error('Tidak ada data untuk diekspor');
      return;
    }
    const headers = ['Kode', 'Judul Kegiatan', 'ORMAWA', 'Tanggal', 'Waktu', 'Gedung', 'Peserta', 'Status'];
    const lines = [
      headers.join(','),
      ...filtered.map((s) =>
        [
          s.code,
          s.title,
          s.organizationShort,
          s.eventDateLabel,
          s.eventTimeLabel,
          s.venueName,
          s.targetParticipants,
          SUBMISSION_STATUS_MAP[s.status].label,
        ]
          .map(escapeCsvCell)
          .join(','),
      ),
    ];
    const blob = new Blob([`\uFEFF${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rekap-pengajuan-sipena-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Rekap CSV (${filtered.length} baris) berhasil diunduh`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Monitor Semua Pengajuan ORMAWA"
        description="Pantau seluruh proposal dan LPJ/SPJ lintas organisasi kemahasiswaan Fakultas Ilmu Komputer."
        badge={<Badge variant="primary">{submissions.length} Berkas TA 2026/2027</Badge>}
        actions={
          <Button variant="outline" onClick={handleDownloadCsv}>
            <Download className="h-4 w-4" />
            Unduh Rekap CSV
          </Button>
        }
      />

      <Card>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kode, judul, atau gedung..."
              className="pl-9"
            />
          </div>
          <SelectField value={orgFilter} onChange={(e) => setOrgFilter(e.target.value)}>
            <option value="ALL">Semua Organisasi / UKM</option>
            {orgs
              .filter((o) => o.status === 'ACTIVE')
              .map((org) => (
                <option key={org.id} value={org.shortName}>
                  {org.shortName} — {org.name}
                </option>
              ))}
          </SelectField>
          <SelectField value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">Semua Status (13 Status)</option>
            {(Object.keys(SUBMISSION_STATUS_MAP) as SubmissionStatus[]).map((st) => (
              <option key={st} value={st}>
                {SUBMISSION_STATUS_MAP[st].label}
              </option>
            ))}
          </SelectField>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-14 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#1E3A8A]" />
          <span className="text-sm font-medium">Memuat seluruh pengajuan...</span>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Tidak ada pengajuan sesuai filter"
          description="Ubah kata kunci pencarian atau pilih status lain."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Kode &amp; Kegiatan</th>
                  <th className="px-4 py-3.5">ORMAWA</th>
                  <th className="px-4 py-3.5">Jadwal &amp; Slot</th>
                  <th className="px-4 py-3.5">Tahap</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <span className="font-mono text-xs font-bold text-[#1E3A8A]">{sub.code}</span>
                      <p className="font-bold text-slate-900">{sub.title}</p>
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant="outline">{sub.organizationShort}</Badge>
                    </td>
                    <td className="px-4 py-4 text-xs">
                      <p className="font-semibold text-slate-800">{sub.eventDateLabel}</p>
                      <p className="text-slate-500">{sub.venueName}</p>
                      <div className="mt-1">
                        <SlotStatusBadge status={sub.slotStatus} />
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <MiniStageStepper status={sub.status} />
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={sub.status} compact />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        {sub.status === 'REVIEW_DEKANAT' && (
                          <Button variant="primary" size="sm" asChild>
                            <Link href={`/telaah/${sub.id}`}>Sahkan</Link>
                          </Button>
                        )}
                        {sub.status === 'MENUNGGU_VERIFIKASI_LPJ_SPJ' && (
                          <Button variant="primary" size="sm" asChild>
                            <Link href={`/dekanat/lpj/${sub.id}`}>Cek LPJ</Link>
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/pengajuan/${sub.id}`}>Detail</Link>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
