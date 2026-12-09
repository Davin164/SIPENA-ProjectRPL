'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  FileSignature,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Stamp,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useRolePreview } from '@/components/providers/role-preview-provider';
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
import { SAMPLE_SUBMISSIONS } from '@/lib/sample-data';
import { ROLE_LABELS, SYSTEM_MESSAGES } from '@/lib/status';
import { cn } from '@/lib/utils';

export default function ReviewerWorkspacePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { role, user, backendConfigured, isAuthenticated } = useRolePreview();

  const submission =
    SAMPLE_SUBMISSIONS.find((s) => s.id === params.id) ?? SAMPLE_SUBMISSIONS[4]!;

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
  const [mobilePane, setMobilePane] = useState<'PDF' | 'PANEL'>('PANEL');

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

  const handleSubmitDecision = async () => {
    setFormError(null);
    if (decision === 'APPROVE' && !hasSignedThisStage) {
      setFormError(SYSTEM_MESSAGES.SIGNATURE_REQUIRED);
      toast.error(SYSTEM_MESSAGES.SIGNATURE_REQUIRED);
      return;
    }
    if (decision === 'REVISE' && !notes.trim()) {
      setFormError(SYSTEM_MESSAGES.REVISION_NOTES_REQUIRED);
      toast.error(SYSTEM_MESSAGES.REVISION_NOTES_REQUIRED);
      return;
    }

    if (backendConfigured && isAuthenticated) {
      try {
        const res = await fetch(`/api/submissions/${params.id}/review`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            decision,
            notes: notes.trim(),
            returnTo,
            signedQrConsent: hasSignedThisStage,
          }),
        });
        const data = await res.json();
        if (res.status === 409) {
          setConcurrencyOpen(true);
          return;
        }
        if (!res.ok) {
          setFormError(data.error ?? 'Gagal memproses keputusan telaah');
          toast.error(data.error ?? 'Gagal memproses keputusan telaah');
          return;
        }
      } catch {
        toast.error('Gagal terhubung ke server');
        return;
      }
    }

    if (decision === 'APPROVE') {
      toast.success(`${forwardLabel} berhasil diproses`);
    } else {
      toast.success(
        `Permintaan revisi dikirim ke ORMAWA (tujuan kembali: ${
          returnTo === 'PEMBINA' ? 'Dosen Pembina' : stageLabel
        })`,
      );
    }
    router.push('/telaah');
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
      {/* Top Bar */}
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

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setConcurrencyOpen(true)}>
            <RefreshCw className="h-3.5 w-3.5" />
            Uji Konflik Bersamaan
          </Button>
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
          Pratinjau Dokumen PDF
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
        {/* Left 60% (7 cols): PDF Viewer */}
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

        {/* Right 40% (5 cols): Sticky Review & Sign Panel */}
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

                {/* Tab Keputusan */}
                <TabsContent value="keputusan" className="space-y-4">
                  {/* 3-Step Sign Flow Indicator */}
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

                  {/* Prior Reviewer Notes */}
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

                  {/* Decision Toggle (Strictly Approve/Sign or Request Revision — NO Final Reject per CH-02) */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDecision('APPROVE');
                        setFormError(null);
                      }}
                      className={cn(
                        'flex flex-col items-start rounded-[10px] border p-3 text-left transition-all',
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
                      onClick={() => {
                        setDecision('REVISE');
                        setFormError(null);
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
                        Minta Revisi
                      </span>
                      <span className="text-[11px] text-slate-500">Kembalikan ke ORMAWA</span>
                    </button>
                  </div>

                  {/* Error Banner */}
                  {formError && (
                    <div className="flex items-start gap-2 rounded-[10px] border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {decision === 'APPROVE' ? (
                    <div className="space-y-3">
                      {/* Digital Signature Step Box */}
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
                                  ? 'Lembar pengesahan halaman 3 telah diperbarui.'
                                  : 'Bubuhkan tanda tangan digital sebelum meneruskan.'}
                              </p>
                            </div>
                          </div>
                          {!hasSignedThisStage && (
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
                              darkColor="#1E3A8A"
                              compact
                              allowDownload
                              showVerifyLink
                            />
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="rev-note-opt">Catatan Persetujuan (Opsional)</Label>
                        <Textarea
                          id="rev-note-opt"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Tambahkan catatan rekomendasi untuk tahap berikutnya..."
                          rows={2}
                        />
                      </div>

                      <Button
                        variant={hasSignedThisStage ? 'success' : 'primary'}
                        size="lg"
                        className="w-full"
                        onClick={handleSubmitDecision}
                      >
                        {role === 'DEKANAT' ? (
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
                          onChange={(e) => {
                            setNotes(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder="Jelaskan bagian proposal atau jadwal yang perlu diperbaiki secara spesifik..."
                          rows={3}
                        />
                      </div>

                      {/* Return target selector for BEM and Dekanat */}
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
                        onClick={handleSubmitDecision}
                      >
                        <RotateCcw className="h-4 w-4" />
                        Kirim Permintaan Revisi
                      </Button>
                    </div>
                  )}
                </TabsContent>

                {/* Tab Riwayat */}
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

                {/* Tab Ringkasan */}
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

      {/* Modals */}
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
