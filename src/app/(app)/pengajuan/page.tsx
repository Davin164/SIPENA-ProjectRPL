'use client';

import Link from 'next/link';
import {
  CalendarDays,
  FilePlus2,
  FolderUp,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import { MiniStageStepper } from '@/components/shared/stage-stepper';
import { SlotStatusBadge, StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { SubmissionItem } from '@/types/sipena';

type FilterTab = 'ALL' | 'ACTIVE' | 'REVISION' | 'LPJ' | 'DRAFT';

export default function OrmawaSubmissionsPage() {
  const { user } = useAuth();
  const [myList, setMyList] = useState<SubmissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<FilterTab>('ALL');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/submissions', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.submissions)) {
          setMyList(data.submissions);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const revisionCount = useMemo(
    () => myList.filter((s) => s.status.startsWith('REVISI_')).length,
    [myList],
  );
  const lpjCount = useMemo(
    () =>
      myList.filter((s) =>
        ['PELAKSANAAN', 'MENUNGGU_VERIFIKASI_LPJ_SPJ', 'REVISI_LPJ_SPJ', 'SELESAI_ARSIP'].includes(
          s.status,
        ),
      ).length,
    [myList],
  );
  const draftCount = useMemo(() => myList.filter((s) => s.status === 'DRAFT').length, [myList]);

  const filtered = useMemo(() => {
    return myList.filter((item) => {
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.venueName.toLowerCase().includes(q);

      if (!matchQ) return false;
      if (tab === 'ACTIVE') {
        return ['REVIEW_PEMBINA', 'REVIEW_BEM', 'REVIEW_DEKANAT', 'DISETUJUI'].includes(
          item.status,
        );
      }
      if (tab === 'REVISION') return item.status.startsWith('REVISI_');
      if (tab === 'LPJ') {
        return [
          'PELAKSANAAN',
          'MENUNGGU_VERIFIKASI_LPJ_SPJ',
          'REVISI_LPJ_SPJ',
          'SELESAI_ARSIP',
        ].includes(item.status);
      }
      if (tab === 'DRAFT') return item.status === 'DRAFT';
      return true;
    });
  }, [myList, query, tab]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengajuan Kegiatan Saya"
        description={`Riwayat seluruh proposal, revisi, status kunci gedung, dan pelaporan LPJ/SPJ ${
          user?.organizationShort ?? 'ORMAWA'
        }.`}
        actions={
          <Button variant="primary" asChild>
            <Link href="/pengajuan/baru">
              <FilePlus2 className="h-4 w-4" />
              Ajukan Event Baru
            </Link>
          </Button>
        }
      />

      {/* Filter Bar */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <Tabs value={tab} onValueChange={(v) => setTab(v as FilterTab)}>
          <TabsList>
            <TabsTrigger value="ALL">Semua ({myList.length})</TabsTrigger>
            <TabsTrigger value="ACTIVE">Diproses &amp; Disetujui</TabsTrigger>
            <TabsTrigger value="REVISION">Perlu Revisi ({revisionCount})</TabsTrigger>
            <TabsTrigger value="LPJ">Fase LPJ/SPJ ({lpjCount})</TabsTrigger>
            <TabsTrigger value="DRAFT">Draft ({draftCount})</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nomor berkas atau judul..."
            className="pl-9"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-14 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#1E3A8A]" />
          <span className="text-sm font-medium">Memuat daftar pengajuan...</span>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Belum ada pengajuan pada kategori ini"
          description="Coba ubah filter atau mulai ajukan proposal kegiatan ORMAWA baru."
          action={
            <Button variant="primary" asChild>
              <Link href="/pengajuan/baru">Ajukan Event Baru</Link>
            </Button>
          }
        />
      ) : (
        <>
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Kegiatan &amp; Kode</th>
                    <th className="px-4 py-3.5">Jadwal &amp; Gedung</th>
                    <th className="px-4 py-3.5">Tahap</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((sub) => (
                    <tr key={sub.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <span className="font-mono text-xs font-bold text-[#1E3A8A]">
                          {sub.code}
                        </span>
                        <Link
                          href={`/pengajuan/${sub.id}`}
                          className="mt-0.5 block font-bold text-slate-900 hover:text-[#1E3A8A] hover:underline"
                        >
                          {sub.title}
                        </Link>
                        <span className="text-xs text-slate-400">
                          v{Math.max(1, sub.versionCount)} · Diperbarui {sub.updatedAtLabel}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-600">
                        <p className="font-semibold text-slate-800">{sub.eventDateLabel}</p>
                        <p>{sub.eventTimeLabel}</p>
                        <p className="mt-0.5 text-slate-500">{sub.venueName}</p>
                      </td>
                      <td className="px-4 py-4">
                        <MiniStageStepper status={sub.status} />
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col items-start gap-1.5">
                          <StatusBadge status={sub.status} compact />
                          <SlotStatusBadge status={sub.slotStatus} />
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {(sub.status.startsWith('REVISI_') || sub.status === 'DRAFT') && (
                            <Button variant="accent" size="sm" asChild>
                              <Link href={`/pengajuan/${sub.id}/edit`}>
                                <RotateCcw className="h-3.5 w-3.5" />
                                {sub.status === 'DRAFT' ? 'Lanjutkan' : 'Revisi'}
                              </Link>
                            </Button>
                          )}
                          {['PELAKSANAAN', 'DISETUJUI', 'REVISI_LPJ_SPJ'].includes(sub.status) && (
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/pengajuan/${sub.id}/lpj`}>
                                <FolderUp className="h-3.5 w-3.5" />
                                LPJ
                              </Link>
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

          <div className="space-y-3 md:hidden">
            {filtered.map((sub) => (
              <Card key={sub.id}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#1E3A8A]">{sub.code}</span>
                    <StatusBadge status={sub.status} compact />
                  </div>
                  <Link
                    href={`/pengajuan/${sub.id}`}
                    className="block text-sm font-bold text-slate-900"
                  >
                    {sub.title}
                  </Link>
                  <div className="space-y-1 text-xs text-slate-500">
                    <p className="flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {sub.eventDateLabel} · {sub.eventTimeLabel}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {sub.venueName}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <MiniStageStepper status={sub.status} />
                    <div className="flex gap-1.5">
                      {(sub.status.startsWith('REVISI_') || sub.status === 'DRAFT') && (
                        <Button variant="accent" size="sm" asChild>
                          <Link href={`/pengajuan/${sub.id}/edit`}>
                            {sub.status === 'DRAFT' ? 'Edit' : 'Revisi'}
                          </Link>
                        </Button>
                      )}
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/pengajuan/${sub.id}`}>Detail</Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
