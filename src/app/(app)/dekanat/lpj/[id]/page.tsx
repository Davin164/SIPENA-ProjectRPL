'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  AlertCircle,
  Archive,
  ArrowLeft,
  CheckCircle2,
  FileSpreadsheet,
  RotateCcw,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useRolePreview } from '@/components/providers/role-preview-provider';
import { PdfPreviewPane } from '@/components/shared/pdf-preview-pane';
import { StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label, Textarea } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/toggle-controls';
import { SAMPLE_SUBMISSIONS } from '@/lib/sample-data';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { cn } from '@/lib/utils';

export default function DekanatLpjVerifyDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { backendConfigured, isAuthenticated } = useRolePreview();
  const submission =
    SAMPLE_SUBMISSIONS.find((s) => s.id === params.id) ?? SAMPLE_SUBMISSIONS[5]!;

  const [activeDoc, setActiveDoc] = useState<'LPJ' | 'SPJ'>('LPJ');
  const [decision, setDecision] = useState<'ARCHIVE' | 'REVISE'>('ARCHIVE');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkLpj, setCheckLpj] = useState(true);
  const [checkSpj, setCheckSpj] = useState(true);
  const [checkDocs, setCheckDocs] = useState(true);

  const lpjDoc = submission.documents.find((d) => d.type === 'LPJ');
  const spjDoc = submission.documents.find((d) => d.type === 'SPJ');
  const shownFileName =
    activeDoc === 'LPJ'
      ? lpjDoc?.fileName ?? 'LPJ-Kegiatan-2026.pdf'
      : spjDoc?.fileName ?? 'SPJ-Keuangan-2026.pdf';

  const handleSubmit = async () => {
    setErrorMsg(null);
    if (decision === 'REVISE' && !notes.trim()) {
      setErrorMsg(SYSTEM_MESSAGES.REVISION_NOTES_REQUIRED);
      toast.error(SYSTEM_MESSAGES.REVISION_NOTES_REQUIRED);
      return;
    }
    if (decision === 'ARCHIVE' && (!checkLpj || !checkSpj || !checkDocs)) {
      setErrorMsg('Pastikan seluruh kelengkapan LPJ, SPJ, dan dokumentasi telah dicentang.');
      return;
    }
    if (backendConfigured && isAuthenticated) {
      const res = await fetch(`/api/submissions/${params.id}/lpj/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          notes: notes.trim(),
          checklistComplete: checkLpj && checkSpj && checkDocs,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Gagal memproses verifikasi LPJ/SPJ');
        toast.error(data.error ?? 'Gagal memproses verifikasi LPJ/SPJ');
        return;
      }
    }
    toast.success(
      decision === 'ARCHIVE'
        ? 'LPJ/SPJ disetujui dan kegiatan diarsipkan (SELESAI_ARSIP)'
        : 'Permintaan revisi LPJ/SPJ dikirim ke ORMAWA',
    );
    router.push('/dekanat/lpj');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dekanat/lpj">
              <ArrowLeft className="h-4 w-4" />
              Antrean LPJ / SPJ
            </Link>
          </Button>
          <span className="font-mono text-xs font-bold text-[#1E3A8A]">{submission.code}</span>
          <StatusBadge status={submission.status} compact />
        </div>

        {/* Toggle LPJ | SPJ document */}
        <div className="inline-flex rounded-[10px] border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setActiveDoc('LPJ')}
            className={cn(
              'rounded-[8px] px-3 py-1.5 text-xs font-bold transition-all',
              activeDoc === 'LPJ' ? 'bg-white text-[#1E3A8A] shadow-sm' : 'text-slate-600',
            )}
          >
            Berkas LPJ (PDF)
          </button>
          <button
            type="button"
            onClick={() => setActiveDoc('SPJ')}
            className={cn(
              'rounded-[8px] px-3 py-1.5 text-xs font-bold transition-all',
              activeDoc === 'SPJ' ? 'bg-white text-[#1E3A8A] shadow-sm' : 'text-slate-600',
            )}
          >
            Berkas SPJ (PDF)
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: LPJ / SPJ PDF Preview */}
        <div className="min-h-[640px] lg:col-span-7">
          <PdfPreviewPane
            fileName={shownFileName}
            title={`${activeDoc} — ${submission.title}`}
            organizationName={submission.organizationName}
            code={submission.code}
          />
        </div>

        {/* Right: Verification Panel */}
        <div className="lg:col-span-5">
          <Card className="lg:sticky lg:top-20">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Badge variant="primary">{submission.organizationShort}</Badge>
                <Badge variant="info">
                  <FileSpreadsheet className="h-3 w-3" />
                  Verifikasi Dekanat
                </Badge>
              </div>
              <CardTitle className="pt-1 text-lg">{submission.title}</CardTitle>
              <CardDescription>
                Dilaksanakan {submission.eventDateLabel} · {submission.venueName}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Verification Checklist */}
              <div className="space-y-2.5 rounded-[10px] border border-slate-200 bg-slate-50/70 p-3.5">
                <p className="text-xs font-bold text-slate-700">Daftar Periksa Kelengkapan</p>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                  <Checkbox checked={checkLpj} onCheckedChange={(v) => setCheckLpj(Boolean(v))} />
                  <span>LPJ memuat realisasi kegiatan &amp; daftar hadir peserta</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                  <Checkbox checked={checkSpj} onCheckedChange={(v) => setCheckSpj(Boolean(v))} />
                  <span>SPJ melampirkan bukti kwitansi / nota yang sah</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                  <Checkbox checked={checkDocs} onCheckedChange={(v) => setCheckDocs(Boolean(v))} />
                  <span>Dokumentasi kegiatan sesuai jadwal yang disetujui</span>
                </label>
              </div>

              {/* Decision Cards */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDecision('ARCHIVE');
                    setErrorMsg(null);
                  }}
                  className={cn(
                    'flex flex-col items-start rounded-[10px] border p-3 text-left transition-all',
                    decision === 'ARCHIVE'
                      ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-white hover:bg-slate-50',
                  )}
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span className="mt-1.5 text-xs font-extrabold text-slate-900">
                    Setujui &amp; Arsipkan
                  </span>
                  <span className="text-[11px] text-slate-500">Status Selesai &amp; Arsip</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDecision('REVISE');
                    setErrorMsg(null);
                  }}
                  className={cn(
                    'flex flex-col items-start rounded-[10px] border p-3 text-left transition-all',
                    decision === 'REVISE'
                      ? 'border-amber-500 bg-amber-50/70 ring-2 ring-amber-500/20'
                      : 'border-slate-200 bg-white hover:bg-slate-50',
                  )}
                >
                  <RotateCcw className="h-4 w-4 text-amber-600" />
                  <span className="mt-1.5 text-xs font-extrabold text-slate-900">
                    Minta Revisi LPJ
                  </span>
                  <span className="text-[11px] text-slate-500">Kembalikan ke ORMAWA</span>
                </button>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-[10px] border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="lpj-verify-notes" required={decision === 'REVISE'}>
                  {decision === 'REVISE' ? 'Catatan Revisi LPJ/SPJ' : 'Catatan Arsip (Opsional)'}
                </Label>
                <Textarea
                  id="lpj-verify-notes"
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder={
                    decision === 'REVISE'
                      ? 'Sebutkan lampiran nota atau bagian LPJ yang perlu diperbaiki...'
                      : 'Contoh: Berkas LPJ dan SPJ lengkap, siap diarsipkan.'
                  }
                  rows={3}
                />
              </div>

              <Button
                variant={decision === 'ARCHIVE' ? 'success' : 'accent'}
                size="lg"
                className="w-full"
                onClick={handleSubmit}
              >
                {decision === 'ARCHIVE' ? (
                  <>
                    <Archive className="h-4 w-4" />
                    Setujui &amp; Arsipkan Kegiatan
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-4 w-4" />
                    Kirim Permintaan Revisi LPJ/SPJ
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
