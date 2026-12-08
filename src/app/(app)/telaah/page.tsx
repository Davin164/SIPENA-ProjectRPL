'use client';

import Link from 'next/link';
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Search,
  Stamp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useRolePreview } from '@/components/providers/role-preview-provider';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import { MiniStageStepper } from '@/components/shared/stage-stepper';
import { SlotStatusBadge, StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, SelectField } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SAMPLE_ORGANIZATIONS, SAMPLE_SUBMISSIONS } from '@/lib/sample-data';
import { ROLE_LABELS } from '@/lib/status';

export default function ReviewerQueuePage() {
  const { role } = useRolePreview();
  const [tab, setTab] = useState<'MY_STAGE' | 'ALL'>('MY_STAGE');
  const [query, setQuery] = useState('');
  const [orgFilter, setOrgFilter] = useState('ALL');

  const targetStatus =
    role === 'PEMBINA'
      ? 'REVIEW_PEMBINA'
      : role === 'BEM'
        ? 'REVIEW_BEM'
        : role === 'DEKANAT'
          ? 'REVIEW_DEKANAT'
          : 'REVIEW_PEMBINA';

  const myStageItems = useMemo(
    () => SAMPLE_SUBMISSIONS.filter((s) => s.status === targetStatus),
    [targetStatus],
  );

  const allReviewable = useMemo(
    () =>
      SAMPLE_SUBMISSIONS.filter((s) =>
        [
          'REVIEW_PEMBINA',
          'REVISI_PEMBINA',
          'REVIEW_BEM',
          'REVISI_BEM',
          'REVIEW_DEKANAT',
          'REVISI_DEKANAT',
          'DISETUJUI',
        ].includes(s.status),
      ),
    [],
  );

  const sourceList = tab === 'MY_STAGE' ? myStageItems : allReviewable;

  const filtered = useMemo(() => {
    return sourceList.filter((s) => {
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.organizationName.toLowerCase().includes(q);
      const matchOrg = orgFilter === 'ALL' || s.organizationShort === orgFilter;
      return matchQ && matchOrg;
    });
  }, [sourceList, query, orgFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={role === 'DEKANAT' ? 'Antrean Pengesahan Proposal' : 'Antrean Telaah Proposal'}
        description={`Mode peran aktif: ${ROLE_LABELS[role].name}. Buka berkas untuk telaah split-screen PDF dan tanda tangan digital.`}
        badge={
          <Badge variant={role === 'DEKANAT' ? 'primary' : 'info'}>
            {myStageItems.length} Menunggu Tahap Ini
          </Badge>
        }
      />

      {/* Filter Row */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <Tabs value={tab} onValueChange={(v) => setTab(v as 'MY_STAGE' | 'ALL')}>
          <TabsList>
            <TabsTrigger value="MY_STAGE">
              Menunggu Telaah Saya ({myStageItems.length})
            </TabsTrigger>
            <TabsTrigger value="ALL">Semua Berkas Masuk ({allReviewable.length})</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kegiatan atau kode..."
              className="pl-9"
            />
          </div>
          <SelectField
            value={orgFilter}
            onChange={(e) => setOrgFilter(e.target.value)}
            className="sm:w-48"
          >
            <option value="ALL">Semua ORMAWA</option>
            {SAMPLE_ORGANIZATIONS.filter((o) => o.status === 'ACTIVE').map((org) => (
              <option key={org.id} value={org.shortName}>
                {org.shortName}
              </option>
            ))}
          </SelectField>
        </div>
      </div>

      {/* Queue List */}
      {filtered.length === 0 ? (
        <EmptyState
          title="Tidak ada berkas pada filter ini"
          description="Gunakan tab 'Semua Berkas Masuk' atau ganti peran melalui Role Switcher di bilah atas untuk meninjau antrean tahap lain."
          action={
            <Button variant="outline" onClick={() => setTab('ALL')}>
              Tampilkan Semua Berkas Masuk
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((sub) => {
            const isActionableHere = sub.status === targetStatus;
            const hasPembinaSig = sub.signatures.some((s) => s.stage === 'PEMBINA');
            const hasBemSig = sub.signatures.some((s) => s.stage === 'BEM');

            return (
              <Card
                key={sub.id}
                className={
                  isActionableHere
                    ? 'border-[#1E3A8A]/30 bg-white shadow-sm transition-all hover:shadow-card-hover'
                    : 'transition-all hover:bg-slate-50/70'
                }
              >
                <CardContent className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#1E3A8A]">{sub.code}</span>
                      <Badge variant="primary">{sub.organizationShort}</Badge>
                      <StatusBadge status={sub.status} compact />
                      <SlotStatusBadge status={sub.slotStatus} />
                      {sub.waitingLabel && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                          <Clock className="h-3 w-3" />
                          {sub.waitingLabel}
                        </span>
                      )}
                    </div>

                    <h2 className="text-base font-extrabold text-slate-900">{sub.title}</h2>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                        {sub.eventDateLabel} · {sub.eventTimeLabel}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        {sub.venueName}
                      </span>
                      <span className="text-slate-400">PDF v{Math.max(1, sub.versionCount)}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <MiniStageStepper status={sub.status} />
                      {hasPembinaSig && (
                        <Badge variant="success" className="text-[10px]">
                          <CheckCircle2 className="h-3 w-3" /> TTD Pembina
                        </Badge>
                      )}
                      {hasBemSig && (
                        <Badge variant="success" className="text-[10px]">
                          <CheckCircle2 className="h-3 w-3" /> TTD BEM
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button variant={isActionableHere ? 'primary' : 'outline'} asChild>
                      <Link href={`/telaah/${sub.id}`}>
                        {role === 'DEKANAT' ? (
                          <Stamp className="h-4 w-4" />
                        ) : (
                          <ClipboardCheck className="h-4 w-4" />
                        )}
                        {isActionableHere
                          ? role === 'DEKANAT'
                            ? 'Telaah & Sahkan Final'
                            : 'Mulai Telaah & TTD'
                          : 'Buka Workspace'}
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
