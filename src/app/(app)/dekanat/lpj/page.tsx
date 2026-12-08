'use client';

import Link from 'next/link';
import { AlertTriangle, CalendarDays, FileSpreadsheet, FolderCheck } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SAMPLE_SUBMISSIONS } from '@/lib/sample-data';

type LpjTab = 'WAITING' | 'OVERDUE' | 'ALL';

export default function DekanatLpjQueuePage() {
  const [tab, setTab] = useState<LpjTab>('WAITING');

  const lpjItems = SAMPLE_SUBMISSIONS.filter((s) =>
    ['MENUNGGU_VERIFIKASI_LPJ_SPJ', 'REVISI_LPJ_SPJ', 'PELAKSANAAN', 'SELESAI_ARSIP'].includes(
      s.status,
    ),
  );

  const filtered = lpjItems.filter((item) => {
    if (tab === 'WAITING') return item.status === 'MENUNGGU_VERIFIKASI_LPJ_SPJ';
    if (tab === 'OVERDUE') return Boolean(item.lpjOverdue);
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Verifikasi LPJ &amp; SPJ Dekanat"
        description="Periksa berkas laporan pertanggungjawaban pasca-kegiatan yang dikirim langsung oleh ORMAWA/UKM."
        badge={<Badge variant="info">Alur Langsung Pasca-Kegiatan</Badge>}
      />

      <Tabs value={tab} onValueChange={(v) => setTab(v as LpjTab)}>
        <TabsList>
          <TabsTrigger value="WAITING">Menunggu Verifikasi (1)</TabsTrigger>
          <TabsTrigger value="OVERDUE">Terlambat Unggah (1)</TabsTrigger>
          <TabsTrigger value="ALL">Semua Fase LPJ ({lpjItems.length})</TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <EmptyState
          title="Belum ada berkas LPJ/SPJ pada kategori ini"
          description="Pilih tab lain untuk meninjau daftar pertanggungjawaban kegiatan."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <Card key={item.id} className="transition-all hover:shadow-card-hover">
              <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#1E3A8A]">{item.code}</span>
                    <Badge variant="primary">{item.organizationShort}</Badge>
                    <StatusBadge status={item.status} compact />
                    {item.lpjOverdue && (
                      <Badge variant="danger">
                        <AlertTriangle className="h-3 w-3" />
                        Lewat Tenggat
                      </Badge>
                    )}
                  </div>
                  <h2 className="text-base font-extrabold text-slate-900">{item.title}</h2>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                      Dilaksanakan: {item.eventDateLabel}
                    </span>
                    {item.lpjDeadlineLabel && <span>Tenggat: {item.lpjDeadlineLabel}</span>}
                    <span>{item.documents.length} berkas PDF terlampir</span>
                  </div>
                </div>

                <Button
                  variant={item.status === 'MENUNGGU_VERIFIKASI_LPJ_SPJ' ? 'primary' : 'outline'}
                  asChild
                >
                  <Link href={`/dekanat/lpj/${item.id}`}>
                    {item.status === 'MENUNGGU_VERIFIKASI_LPJ_SPJ' ? (
                      <>
                        <FolderCheck className="h-4 w-4" />
                        Periksa LPJ &amp; SPJ
                      </>
                    ) : (
                      <>
                        <FileSpreadsheet className="h-4 w-4" />
                        Lihat Status
                      </>
                    )}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
