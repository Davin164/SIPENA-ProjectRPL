'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  FileSignature,
  Loader2,
  RotateCcw,
  Send,
  ShieldCheck,
  Stamp,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/components/providers/auth-provider';
import { ConcurrencyDialog } from '@/components/shared/dialogs';
import { PdfPreviewPane } from '@/components/shared/pdf-preview-pane';
import { QrSignatureStamp } from '@/components/shared/qr-signature-stamp';
import { SlotStatusBadge, StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label, Textarea } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SignatureDialog } from '@/features/review/signature-dialog';
import { ROLE_LABELS, SYSTEM_MESSAGES } from '@/lib/status';
import { cn } from '@/lib/utils';
import type { SubmissionItem } from '@/types/sipena';

export default function ReviewerWorkspacePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { role, user } = useAuth();

  const [submission, setSubmission] = useState<SubmissionItem | null>(null);
  const [rawUpdatedAt, setRawUpdatedAt] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [decision, setDecision] = useState<'APPROVE' | 'REVISE'>('APPROVE');
  const [signedStamp, setSignedStamp] = useState<{
    id: string;
    signedAt: string;
    sha256: string;
  } | null>(null);
  const hasSignedThisStage = Boolean(signedStamp);
  const [notes, setNotes] = useState('');
  const [returnTo, setReturnTo] = useState<'SAME_STAGE' | 'PEMBINA'>('SAME_STAGE');
  const [formError, setFormError] = useState<string | null>(null);
  const [sigDialogOpen, setSigDialogOpen] = useState(false);
  const [concurrencyOpen, setConcurrencyOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [mobilePane, setMobilePane] = useState<'PDF' | 'PANEL'>('PANEL');

  useEffect(() => {
    if (!params.id) return;
    let active = true;
    fetch(`/api/submissions/${encodeURIComponent(params.id)}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok || !data.submission) {
          setLoadError(data.error ?? 'Pengajuan tidak ditemukan atau tidak berada dalam wewenang Anda');
          return;
        }
        setSubmission(data.submission);
        setRawUpdatedAt(data.rawUpdatedAt);
      })
      .catch(() => {
        if (active) setLoadError('Gagal memuat detail proposal');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="mr-2 h-6 w-6 animate-spin text-[#1E3A8A]" />
        <span className="text-sm font-medium">Memuat workspace telaah...</span>
      </div>
    );
  }

  if (!submission || !user || !role) {
    return (
      <Card className="mx-auto max-w-lg border-red-200 bg-red-50/40 text-center">
        <CardContent className="p-8">
          <AlertTriangle className="mx-auto h-10 w-10 text-red-600" />
          <h1 className="mt-3 text-lg font-extrabold text-red-900">Berkas Tidak Tersedia</h1>
          <p className="mt-1 text-sm text-red-700">{loadError}</p>
          <Button variant="outline" className="mt-5" asChild>
            <Link href="/telaah">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Antrean Telaah
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const stageLabel =
    role === 'DEKANAT'
      ? 'Dekanat (Final)'
      : role === 'BEM'
        ? 'BEM Fasilkom'
        : 'Dosen Pembina';

  const forwardLabel =
    role === 'DEKANAT'
      ? 'Sahkan Final & Konfirmasi Slot (CONFIRMED)'
      : role === 'BEM'
        ? 'Teruskan ke Dekanat'
        : 'Teruskan ke BEM';

  const expectedStageStatus =
    role === 'PEMBINA'
      ? 'REVIEW_PEMBINA'
      : role === 'BEM'
        ? 'REVIEW_BEM'
        : role === 'DEKANAT'
          ? 'REVIEW_DEKANAT'
          : '';
  const canTakeAction = submission.status === expectedStageStatus;

  const handleSubmitDecision = async () => {
    setFormError(null);
    if (!canTakeAction) {
      setFormError('Status pengajuan saat ini tidak berada pada antrean tahap Anda.');
      return;
    }
    if (decision === 'APPROVE' && !hasSignedThisStage) {
      setFormError(SYSTEM_MESSAGES.SIGNATURE_REQUIRED);
      toast.error(SYSTEM_MESSAGES.SIGNATURE_REQUIRED);
      return;
    }
    if (decision === 'REVISE' && notes.trim().length < 5) {
      setFormError(SYSTEM_MESSAGES.REVISION_NOTES_REQUIRED);
      toast.error(SYSTEM_MESSAGES.REVISION_NOTES_REQUIRED);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/submissions/${encodeURIComponent(submission.id)}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          notes: notes.trim(),
          returnTo,
          signedQrConsent: hasSignedThisStage,
          expectedUpdatedAt: rawUpdatedAt,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 409) {
        setConcurrencyOpen(true);
        return;
      }
      if (!res.ok) {
        setFormError(data.error ?? 'Gagal memproses keputusan telaah');
        toast.error(data.error ?? 'Gagal memproses keputusan telaah');
        return;
      }

      if (decision === 'APPROVE') {
        toast.success(`${forwardLabel} berhasil diproses & tercatat di registri QR`);
      } else {
        toast.success(
          `Permintaan revisi dikirim ke ORMAWA (tujuan kembali: ${
            returnTo === 'PEMBINA' ? 'Dosen Pembina' : stageLabel
          })`,
        );
      }
      router.push('/telaah');
    } catch {
      toast.error('Gagal terhubung ke server');
    } finally {
      setSubmitting(false);
    }
  };

  const previewSignatures = signedStamp
    ? [
        ...submission.signatures,
        {
          id: signedStamp.id,
          stage: role === 'DEKANAT' ? 'DEKANAT_PROPOSAL' : role,
          signerName: user.name,
          signerTitle: user.positionTitle,
          signedAt: signedStamp.signedAt,
          sha256: signedStamp.sha256,
        },
      ]
    : submission.signatures;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/telaah">
              <ArrowLeft className="h-4 w-4" />
              Antrean Telaah
            </Link>
          </Button>
          <span className="font-mono text-xs font-bold text-[#1E3A8A]">{submission.code}</span>
          <StatusBadge status={submission.status} compact />
        </div>
      </div>

      {/* Mobile Pane Switcher */}
      <div className="grid grid-cols-2 gap-1 rounded-[10px] border border-slate-200 bg-slate-100 p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePane('PDF')}
          className={cn(
            'rounded-[8px] py-2 text-xs font-bold',
            mobilePane === 'PDF' ? 'bg-white text-[#1E3A8A] shadow-sm' : 'text-slate-600',
          )}
        >
          Dokumen PDF
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('PANEL')}
          className={cn(
            'rounded-[8px] py-2 text-xs font-bold',
            mobilePane === 'PANEL' ? 'bg-white text-[#1E3A8A] shadow-sm' : 'text-slate-600',
          )}
        >
          Panel Telaah &amp; TTD
        </button>
      </div>

      {/* 60:40 Split Screen Desktop Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div
          className={cn(
            'min-h-[680px] lg:col-span-7 lg:block',
            mobilePane === 'PDF' ? 'block' : 'hidden',
          )}
        >
          <PdfPreviewPane
            fileName={submission.documents[0]?.fileName ?? `${submission.code}.pdf`}
            title={submission.title}
            organizationName={submission.organizationName}
            code={submission.code}
            versions={submission.documents.map((d) => ({
              id: d.id,
              label: `${d.type} v${d.version}${d.isSigned ? ' (TTD)' : ''}`,
            }))}
            signatures={previewSignatures}
          />
        </div>

        <div
          className={cn(
            'space-y-4 lg:col-span-5 lg:block',
            mobilePane === 'PANEL' ? 'block' : 'hidden',
          )}
        >
          <Card className="lg:sticky lg:top-20">
            <CardHeader className="border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="primary">{submission.organizationShort}</Badge>
                <SlotStatusBadge status={submission.slotStatus} />
              </div>
              <CardTitle className="pt-1 text-lg leading-snug">{submission.title}</CardTitle>
              <CardDescription className="flex flex-wrap items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {submission.eventDateLabel} · {submission.eventTimeLabel}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5" />
                  {submission.venueName}
                </span>
              </CardDescription>
            </CardHeader>

            <CardContent className="p-4">
              <Tabs defaultValue="keputusan">
                <TabsList className="w-full">
                  <TabsTrigger value="keputusan" className="flex-1">
                    Keputusan
                  </TabsTrigger>
                  <TabsTrigger value="riwayat" className="flex-1">
                    Riwayat ({submission.timeline.length})
                  </TabsTrigger>
                  <TabsTrigger value="detail" className="flex-1">
                    Ringkasan
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="keputusan" className="space-y-4">
                  {!canTakeAction && (
                    <div className="rounded-[10px] border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                      Berkas ini saat ini berstatus <strong>{submission.status}</strong> (mode baca
                      saja pada tahap {stageLabel}).
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-1.5 rounded-[10px] border border-slate-200 bg-slate-50 p-2 text-center text-[11px] font-bold">
                    <div className="rounded-md bg-emerald-100 px-2 py-1.5 text-emerald-800">
                      1. Telaah ✓
                    </div>
                    <div
                      className={cn(
                        'rounded-md px-2 py-1.5',
                        hasSignedThisStage
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-blue-100 text-[#1E3A8A]',
                      )}
                    >
                      2. TTD {hasSignedThisStage ? '✓' : 'Digital'}
                    </div>
                    <div className="rounded-md bg-white px-2 py-1.5 text-slate-500">
                      3. {role === 'DEKANAT' ? 'Sahkan' : 'Teruskan'}
                    </div>
                  </div>

                  {(submission.pembinaNote || submission.bemNote) && (
                    <div className="space-y-2 rounded-[10px] border border-slate-200 bg-slate-50/70 p-3 text-xs">
                      <p className="font-bold text-slate-700">Catatan Penelaah Sebelumnya:</p>
                      {submission.pembinaNote && (
                        <p className="text-slate-600">
                          <strong>Pembina:</strong> {submission.pembinaNote}
                        </p>
                      )}
                      {submission.bemNote && (
                        <p className="text-slate-600">
                          <strong>BEM:</strong> {submission.bemNote}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={!canTakeAction}
                      onClick={() => {
                        setDecision('APPROVE');
                        setFormError(null);
                      }}
                      className={cn(
                        'flex flex-col items-start rounded-[10px] border p-3 text-left transition-all disabled:opacity-50',
                        decision === 'APPROVE'
                          ? 'border-[#1E3A8A] bg-blue-50/70 ring-2 ring-[#1E3A8A]/15'
                          : 'border-slate-200 bg-white hover:bg-slate-50',
                      )}
                    >
                      <Stamp className="h-4 w-4 text-[#1E3A8A]" />
                      <span className="mt-1.5 text-xs font-extrabold text-slate-900">
                        Setujui &amp; TTD
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {role === 'DEKANAT' ? 'Pengesahan akhir' : 'Lanjut tahap berikut'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={!canTakeAction}
                      onClick={() => {
                        setDecision('REVISE');
                        setFormError(null);
                      }}
                      className={cn(
                        'flex flex-col items-start rounded-[10px] border p-3 text-left transition-all disabled:opacity-50',
                        decision === 'REVISE'
                          ? 'border-amber-500 bg-amber-50/70 ring-2 ring-amber-500/20'
                          : 'border-slate-200 bg-white hover:bg-slate-50',
                      )}
                    >
                      <RotateCcw className="h-4 w-4 text-amber-600" />
                      <span className="mt-1.5 text-xs font-extrabold text-slate-900">
                        Minta Revisi
                      </span>
                      <span className="text-[11px] text-slate-500">Kembalikan ke ORMAWA</span>
                    </button>
                  </div>

                  {formError && (
                    <div className="flex items-start gap-2 rounded-[10px] border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {decision === 'APPROVE' ? (
                    <div className="space-y-3">
                      <div
                        className={cn(
                          'rounded-[10px] border p-3.5',
                          hasSignedThisStage
                            ? 'border-emerald-300 bg-emerald-50/70'
                            : 'border-blue-200 bg-blue-50/50',
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {hasSignedThisStage ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                            ) : (
                              <FileSignature className="h-5 w-5 text-[#1E3A8A]" />
                            )}
                            <div>
                              <p className="text-xs font-extrabold text-slate-900">
                                {hasSignedThisStage
                                  ? `TTD Digital ${stageLabel} Lengkap`
                                  : `Wajib TTD Digital (${ROLE_LABELS[role].short})`}
                              </p>
                              <p className="text-[11px] text-slate-600">
                                {hasSignedThisStage
                                  ? 'Persetujuan stempel QR siap diterbitkan ke server.'
                                  : 'Bubuhkan tanda tangan QR digital sebelum meneruskan.'}
                              </p>
                            </div>
                          </div>
                          {!hasSignedThisStage && canTakeAction && (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => setSigDialogOpen(true)}
                            >
                              Tanda Tangani QR
                            </Button>
                          )}
                        </div>
                        {signedStamp && (
                          <div className="mt-3 border-t border-emerald-200/80 pt-3">
                            <QrSignatureStamp
                              signatureId={signedStamp.id}
                              stageLabel={stageLabel}
                              signerName={user.name}
                              signerTitle={user.positionTitle}
                              signedAt={signedStamp.signedAt}
                              sha256={signedStamp.sha256}
                              darkColor={user.qrColor === '#0F172A' ? '#0F172A' : '#1E3A8A'}
                              compact
                            />
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="rev-note-opt">Catatan Persetujuan (Opsional)</Label>
                        <Textarea
                          id="rev-note-opt"
                          value={notes}
                          disabled={!canTakeAction}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Tambahkan catatan rekomendasi untuk tahap berikutnya..."
                          rows={2}
                        />
                      </div>

                      <Button
                        variant={hasSignedThisStage ? 'success' : 'primary'}
                        size="lg"
                        className="w-full"
                        disabled={!canTakeAction || submitting}
                        onClick={() => void handleSubmitDecision()}
                      >
                        {submitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : role === 'DEKANAT' ? (
                          <ShieldCheck className="h-4 w-4" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                        {forwardLabel}
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="rev-note-req" required>
                          Catatan Revisi untuk ORMAWA
                        </Label>
                        <Textarea
                          id="rev-note-req"
                          value={notes}
                          disabled={!canTakeAction}
                          onChange={(e) => {
                            setNotes(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder="Jelaskan bagian proposal atau jadwal yang perlu diperbaiki secara spesifik..."
                          rows={3}
                        />
                      </div>

                      {(role === 'BEM' || role === 'DEKANAT') && (
                        <div className="space-y-2 rounded-[10px] border border-slate-200 bg-slate-50 p-3">
                          <p className="text-xs font-bold text-slate-700">
                            Tujuan Pengembalian Setelah ORMAWA Mengunggah Revisi:
                          </p>
                          <label className="flex cursor-pointer items-start gap-2 text-xs">
                            <input
                              type="radio"
                              name="returnTo"
                              checked={returnTo === 'SAME_STAGE'}
                              onChange={() => setReturnTo('SAME_STAGE')}
                              className="mt-0.5 accent-[#1E3A8A]"
                            />
                            <span>
                              <strong>Kembali ke {stageLabel}</strong> (revisi minor, TTD tahap
                              sebelumnya tetap berlaku)
                            </span>
                          </label>
                          <label className="flex cursor-pointer items-start gap-2 text-xs">
                            <input
                              type="radio"
                              name="returnTo"
                              checked={returnTo === 'PEMBINA'}
                              onChange={() => setReturnTo('PEMBINA')}
                              className="mt-0.5 accent-[#1E3A8A]"
                            />
                            <span>
                              <strong>Ulang dari Dosen Pembina</strong> (perubahan substansi besar,
                              siklus TTD dimulai ulang)
                            </span>
                          </label>
                        </div>
                      )}

                      <Button
                        variant="accent"
                        size="lg"
                        className="w-full"
                        disabled={!canTakeAction || submitting}
                        onClick={() => void handleSubmitDecision()}
                      >
                        {submitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <RotateCcw className="h-4 w-4" />
                        )}
                        Kirim Permintaan Revisi
                      </Button>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="riwayat" className="max-h-[420px] space-y-3 overflow-y-auto">
                  {submission.timeline.map((ev) => (
                    <div key={ev.id} className="border-l-2 border-slate-200 pl-3 text-xs">
                      <p className="font-bold text-slate-900">{ev.title}</p>
                      <p className="text-slate-500">
                        {ev.actor} ({ev.role}) · {ev.timestamp}
                      </p>
                      {ev.note && (
                        <p className="mt-1 rounded bg-slate-50 p-2 text-slate-700">{ev.note}</p>
                      )}
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="detail" className="space-y-3 text-xs text-slate-600">
                  <p className="leading-relaxed">{submission.description}</p>
                  <div className="rounded-[10px] border border-slate-200 bg-slate-50 p-3">
                    <p>
                      <strong>Target Peserta:</strong> {submission.targetParticipants} Orang
                    </p>
                    <p className="mt-1">
                      <strong>Mode:</strong> {submission.eventMode}
                    </p>
                    <p className="mt-1">
                      <strong>Gedung:</strong> {submission.venueName}
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>

      <SignatureDialog
        open={sigDialogOpen}
        onOpenChange={setSigDialogOpen}
        submission={submission}
        signer={user}
        stageLabel={stageLabel}
        onSigned={(generated) => {
          setSignedStamp(generated);
          setFormError(null);
        }}
      />

      <ConcurrencyDialog open={concurrencyOpen} onOpenChange={setConcurrencyOpen} />
    </div>
  );
}
