'use client';

import { CheckCircle2, FileSignature, QrCode, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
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
import type { SampleSubmission, SampleUser } from '@/lib/sample-data';
import { previewToastMessage } from '@/lib/utils';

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
  submission: SampleSubmission;
  signer: SampleUser;
  stageLabel: string;
  onSigned: () => void;
}) {
  const [consent, setConsent] = useState(false);

  const handleConfirmSign = () => {
    if (!consent) {
      toast.error('Centang persetujuan tanda tangan digital terlebih dahulu');
      return;
    }
    onSigned();
    onOpenChange(false);
    setConsent(false);
    toast.success(
      previewToastMessage(`TTD Digital ${stageLabel} & QR SHA-256 berhasil disematkan`),
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#1E3A8A]">
            <FileSignature className="h-4 w-4" />
            Konfirmasi Pembubuhan Tanda Tangan Digital
          </div>
          <DialogTitle>Pratinjau Lembar Pengesahan Digital</DialogTitle>
          <DialogDescription>
            Tanda tangan Anda akan disematkan secara berurutan pada halaman terakhir berkas PDF{' '}
            <strong>{submission.code}</strong> beserta QR verifikasi publik dan sidik jari SHA-256.
          </DialogDescription>
        </DialogHeader>

        {/* Simulated Signature Sheet Preview */}
        <div className="space-y-3 rounded-[12px] border border-slate-200 bg-slate-50 p-4">
          <div className="border-b border-slate-200 pb-2.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E3A8A]">
              Lembar Pengesahan Digital · Fasilkom Universitas Sriwijaya
            </p>
            <p className="mt-0.5 text-xs font-bold text-slate-900">{submission.title}</p>
          </div>

          {/* Prior Signatures */}
          {submission.signatures.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                Pengesahan Tahap Sebelumnya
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

          {/* Active Signer Preview Box */}
          <div className="rounded-[10px] border-2 border-[#1E3A8A]/40 bg-white p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#1E3A8A]">
                  <ShieldCheck className="h-3 w-3" />
                  Akan Disematkan ({stageLabel})
                </span>
                <p className="mt-3 font-serif text-2xl italic tracking-wide text-[#1E3A8A]">
                  {signer.name.split(',')[0]}
                </p>
                <p className="mt-1 text-xs font-bold text-slate-900">{signer.name}</p>
                <p className="text-[11px] text-slate-500">{signer.positionTitle}</p>
              </div>
              <div className="flex flex-col items-center rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-slate-700">
                <QrCode className="h-14 w-14 text-[#1E3A8A]" />
                <span className="mt-1 font-mono text-[9px] text-slate-500">QR + SHA-256</span>
              </div>
            </div>
          </div>
        </div>

        {/* Consent Checkbox */}
        <div className="flex items-start gap-3 rounded-[10px] border border-blue-200 bg-blue-50/50 p-3.5">
          <Checkbox
            id="sig-consent"
            checked={consent}
            onCheckedChange={(v) => setConsent(Boolean(v))}
            className="mt-0.5"
          />
          <label htmlFor="sig-consent" className="cursor-pointer text-xs leading-relaxed text-slate-700">
            Saya menyatakan telah menelaah substansi dan jadwal proposal <strong>{submission.code}</strong>{' '}
            serta menyetujui pembubuhan tanda tangan digital resmi SiPENA atas nama{' '}
            <strong>{signer.name}</strong>.
          </label>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button variant="primary" onClick={handleConfirmSign}>
            <FileSignature className="h-4 w-4" />
            Bubuhkan Tanda Tangan Digital
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
