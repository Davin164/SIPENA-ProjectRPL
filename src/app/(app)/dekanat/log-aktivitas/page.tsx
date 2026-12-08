'use client';

import Link from 'next/link';
import { ExternalLink, Lock, Search, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { HashText } from '@/components/shared/hash-text';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input, SelectField } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SAMPLE_ACTIVITY_LOGS, SAMPLE_SUBMISSIONS } from '@/lib/sample-data';
import { ROLE_LABELS, type UserRole } from '@/lib/status';
import { cn } from '@/lib/utils';

export default function DekanatAuditLogPage() {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');

  const filteredLogs = useMemo(() => {
    return SAMPLE_ACTIVITY_LOGS.filter((log) => {
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        log.actor.toLowerCase().includes(q) ||
        log.code.toLowerCase().includes(q) ||
        log.description.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q);
      const matchRole = roleFilter === 'ALL' || log.role === roleFilter;
      return matchQ && matchRole;
    });
  }, [query, roleFilter]);

  const allSignatures = useMemo(
    () =>
      SAMPLE_SUBMISSIONS.flatMap((s) =>
        s.signatures.map((sig) => ({
          ...sig,
          code: s.code,
          title: s.title,
          organizationShort: s.organizationShort,
        })),
      ),
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Log Aktivitas &amp; Tanda Tangan Digital"
        description="Rekam jejak audit permanen seluruh aksi pengguna, perubahan status, dan verifikasi tanda tangan SHA-256."
        badge={
          <Badge variant="outline" className="border-slate-300 bg-slate-100 text-slate-800">
            <Lock className="h-3 w-3" />
            Append-Only · Tidak Dapat Diubah/Dihapus
          </Badge>
        }
      />

      <Tabs defaultValue="aktivitas">
        <TabsList>
          <TabsTrigger value="aktivitas">Log Aktivitas ({SAMPLE_ACTIVITY_LOGS.length})</TabsTrigger>
          <TabsTrigger value="ttd">
            Log Tanda Tangan Digital ({allSignatures.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="aktivitas" className="space-y-4">
          <Card>
            <CardContent className="grid gap-3 p-4 sm:grid-cols-3">
              <div className="relative sm:col-span-2">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari aktor, kode EVT, aksi, atau deskripsi..."
                  className="pl-9"
                />
              </div>
              <SelectField
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as 'ALL' | UserRole)}
              >
                <option value="ALL">Semua Peran</option>
                <option value="ORMAWA">Organisasi / UKM</option>
                <option value="PEMBINA">Dosen Pembina</option>
                <option value="BEM">BEM Fasilkom</option>
                <option value="DEKANAT">Dekanat Fasilkom</option>
              </SelectField>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Waktu &amp; IP</th>
                    <th className="px-4 py-3.5">Aktor &amp; Peran</th>
                    <th className="px-4 py-3.5">Aksi &amp; Kode</th>
                    <th className="px-5 py-3.5">Keterangan &amp; Integritas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-800">{log.time}</p>
                        <p className="font-mono text-[11px] text-slate-400">IP {log.ip}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900">{log.actor}</p>
                        <span
                          className={cn(
                            'mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold',
                            ROLE_LABELS[log.role].badgeClass,
                          )}
                        >
                          {ROLE_LABELS[log.role].short}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {log.action}
                        </Badge>
                        <p className="mt-1 font-mono font-bold text-[#1E3A8A]">{log.code}</p>
                      </td>
                      <td className="px-5 py-3.5 space-y-1.5">
                        <p className="text-slate-700">{log.description}</p>
                        {log.hash && <HashText value={log.hash} />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="ttd">
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Kode &amp; Tahap</th>
                    <th className="px-4 py-3.5">Penanda Tangan</th>
                    <th className="px-4 py-3.5">Waktu Sah</th>
                    <th className="px-4 py-3.5">Hash SHA-256</th>
                    <th className="px-5 py-3.5 text-right">Verifikasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allSignatures.map((sig) => (
                    <tr key={sig.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-mono font-bold text-[#1E3A8A]">{sig.code}</p>
                        <Badge variant="success" className="mt-1 text-[10px]">
                          <ShieldCheck className="h-3 w-3" />
                          {sig.stage === 'DEKANAT_PROPOSAL' ? 'DEKANAT FINAL' : sig.stage}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900">{sig.signerName}</p>
                        <p className="text-slate-500">{sig.signerTitle}</p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{sig.signedAt}</td>
                      <td className="px-4 py-3.5">
                        <HashText value={sig.sha256} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/verify/${sig.id}`}
                          className="inline-flex items-center gap-1 font-bold text-[#1E3A8A] hover:underline"
                        >
                          Buka QR <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
