'use client';

import { CheckCircle2, QrCode } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { QrSignatureStamp } from '@/components/shared/qr-signature-stamp';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/toggle-controls';
import type { SubmissionItem, UserProfile } from '@/types/sipena';

export function SignatureDialog({
  open,
  onOpenChange,
  submission,
  signer,
  stageLabel,
  onSigned,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  submission: SubmissionItem;
  signer: UserProfile;
  stageLabel: string;
  onSigned: (generated: { id: string; signedAt: string; sha256: string }) => void;
}) {
  const [consent, setConsent] = useState(false);

  const previewId = useMemo(
    () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : submission.id),
    [submission.id],
  );
  const documentHash = submission.documents[0]?.sha256 ?? 'Menunggu konfirmasi server';

  const handleConfirmSign = () => {
    if (!consent) {
      toast.error('Centang persetujuan tanda tangan QR digital terlebih dahulu');
      return;
    }
    const nowLabel = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    onSigned({
      id: previewId,
      signedAt: `${nowLabel} WIB`,
      sha256: documentHash,
    });
    onOpenChange(false);
    setConsent(false);
    toast.success(`Persetujuan stempel TTD QR ${stageLabel} siap diterbitkan`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#1E3A8A]">
            <QrCode className="h-4 w-4" />
            Pembubuhan Tanda Tangan QR Digital
          </div>
          <DialogTitle>Konfirmasi Stempel QR Lembar Pengesahan</DialogTitle>
          <DialogDescription>
            Server akan menerbitkan UUID Tanda Tangan Digital permanen yang tercatat pada registri
            pengesahan PDF <strong>{submission.code}</strong>.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 rounded-[12px] border border-slate-200 bg-slate-50 p-4">
          <div className="border-b border-slate-200 pb-2.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E3A8A]">
              Lembar Pengesahan Digital · Fasilkom Universitas Sriwijaya
            </p>
            <p className="mt-0.5 text-xs font-bold text-slate-900">{submission.title}</p>
          </div>

          {submission.signatures.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                TTD QR Tahap Sebelumnya
              </p>
              {submission.signatures.map((sig) => (
                <div
                  key={sig.id}
                  className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">{sig.signerName}</p>
                    <p className="text-[11px] text-slate-500">
                      {sig.stage} · {sig.signedAt}
                    </p>
                  </div>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
              ))}
            </div>
          )}

          <div>
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-[#1E3A8A]">
              Stempel TTD QR yang Akan Ditempel
            </p>
            <QrSignatureStamp
              signatureId={previewId}
              stageLabel={stageLabel}
              signerName={signer.name}
              signerTitle={signer.positionTitle}
              signedAt="Diterbitkan otomatis saat disahkan"
              sha256={documentHash}
              darkColor={signer.qrColor === '#0F172A' ? '#0F172A' : '#1E3A8A'}
              showEmblem={signer.showEmblem ?? true}
              compact
            />
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-[10px] border border-blue-200 bg-blue-50/50 p-3.5">
          <Checkbox
            id="sig-consent"
            checked={consent}
            onCheckedChange={(v) => setConsent(Boolean(v))}
            className="mt-0.5"
          />
          <label
            htmlFor="sig-consent"
            className="cursor-pointer text-xs leading-relaxed text-slate-700"
          >
            Saya menyatakan telah menelaah berkas <strong>{submission.code}</strong> dan menyetujui
            penempelan <strong>Stempel Tanda Tangan QR Digital SiPENA</strong> atas nama{' '}
            <strong>{signer.name}</strong>.
          </label>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button variant="primary" onClick={handleConfirmSign}>
            <QrCode className="h-4 w-4" />
            Konfirmasi &amp; Tempel TTD QR
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
