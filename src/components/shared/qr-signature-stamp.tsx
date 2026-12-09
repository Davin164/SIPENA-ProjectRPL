'use client';

import Link from 'next/link';
import QRCode from 'qrcode';
import { Download, ExternalLink, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function QrCodeImage({
  value,
  size = 112,
  darkColor = '#0F172A',
  showEmblem = true,
  className,
}: {
  value: string;
  size?: number;
  darkColor?: string;
  showEmblem?: boolean;
  className?: string;
}) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: Math.max(size * 2, 240),
      margin: 1,
      errorCorrectionLevel: 'H',
      color: {
        dark: darkColor,
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [value, size, darkColor]);

  return (
    <div
      style={{ width: size, height: size }}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-1.5',
        className,
      )}
    >
      {dataUrl ? (
        <img
          src={dataUrl}
          alt={`QR Verifikasi ${value}`}
          width={size}
          height={size}
          className="h-full w-full object-contain"
        />
      ) : (
        <div className="h-full w-full animate-pulse rounded bg-slate-100" />
      )}

      {showEmblem && dataUrl && (
        <span className="pointer-events-none absolute flex h-6 w-6 items-center justify-center rounded-md border-2 border-white bg-[#1E3A8A] text-[8px] font-extrabold tracking-tighter text-white shadow-sm">
          SP
        </span>
      )}
    </div>
  );
}

export function QrSignatureStamp({
  signatureId,
  stageLabel,
  signerName,
  signerTitle,
  signerCode,
  signedAt,
  sha256,
  darkColor = '#0F172A',
  showEmblem = true,
  compact = false,
  allowDownload = false,
  showVerifyLink = false,
  className,
}: {
  signatureId: string;
  stageLabel: string;
  signerName: string;
  signerTitle: string;
  signerCode?: string;
  signedAt: string;
  sha256?: string;
  darkColor?: string;
  showEmblem?: boolean;
  compact?: boolean;
  allowDownload?: boolean;
  showVerifyLink?: boolean;
  className?: string;
}) {
  const [origin, setOrigin] = useState('https://sipena-project-rpl.vercel.app');

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  const verifyPath = `/verify/${encodeURIComponent(signatureId)}`;
  const fullVerifyUrl = `${origin}${verifyPath}`;

  const handleDownloadStamp = async () => {
    try {
      const qrDataUrl = await QRCode.toDataURL(fullVerifyUrl, {
        width: 260,
        margin: 1,
        errorCorrectionLevel: 'H',
        color: { dark: darkColor, light: '#FFFFFF' },
      });

      const canvas = document.createElement('canvas');
      canvas.width = 760;
      canvas.height = 280;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // White card background with border
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#1E3A8A';
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

      // Left indigo accent bar
      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(8, 8, 12, canvas.height - 16);

      // Draw QR image
      const img = new Image();
      img.src = qrDataUrl;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });
      ctx.drawImage(img, 36, 36, 208, 208);

      if (showEmblem) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(118, 118, 44, 44);
        ctx.fillStyle = '#1E3A8A';
        ctx.fillRect(122, 122, 36, 36);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SP', 140, 141);
      }

      // Text details on right
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#1E3A8A';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('DITANDATANGANI SECARA ELEKTRONIK · SiPENA FASILKOM UNSRI', 268, 36);

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(signerName, 268, 72);

      ctx.fillStyle = '#475569';
      ctx.font = '16px sans-serif';
      ctx.fillText(signerTitle, 268, 106);

      if (signerCode) {
        ctx.fillStyle = '#64748B';
        ctx.font = '14px monospace';
        ctx.fillText(signerCode, 268, 134);
      }

      ctx.fillStyle = '#15803D';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(`Tahap: ${stageLabel} · Disahkan: ${signedAt}`, 268, 172);

      if (sha256) {
        ctx.fillStyle = '#64748B';
        ctx.font = '12px monospace';
        ctx.fillText(`SHA-256: ${sha256.slice(0, 32)}...`, 268, 204);
      }

      ctx.fillStyle = '#94A3B8';
      ctx.font = '11px monospace';
      ctx.fillText(fullVerifyUrl, 268, 228);

      const link = document.createElement('a');
      link.download = `stempel-ttd-qr-${signatureId.slice(0, 8)}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      toast.success('Stempel TTD QR berhasil diunduh sebagai PNG');
    } catch {
      toast.error('Gagal mengekspor gambar stempel QR');
    }
  };

  return (
    <div
      className={cn(
        'rounded-[10px] border border-slate-200 bg-white shadow-sm',
        compact ? 'p-3' : 'p-4',
        className,
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-col items-center">
          <QrCodeImage
            value={fullVerifyUrl}
            size={compact ? 84 : 110}
            darkColor={darkColor}
            showEmblem={showEmblem}
          />
          <span className="mt-1 font-mono text-[9px] font-semibold text-slate-400">
            Scan Verifikasi QR
          </span>
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800">
              <ShieldCheck className="h-3 w-3 text-emerald-600" />
              TTD QR Elektronik · {stageLabel}
            </span>
          </div>

          <p className={cn('font-extrabold text-slate-900', compact ? 'text-xs' : 'text-sm')}>
            {signerName}
          </p>
          <p className="text-[11px] text-slate-600">{signerTitle}</p>
          {signerCode && (
            <p className="font-mono text-[10px] text-slate-500">{signerCode}</p>
          )}

          <p className="pt-0.5 text-[10px] text-slate-400">
            Disahkan: <strong className="text-slate-600">{signedAt}</strong>
          </p>

          {sha256 && (
            <p className="truncate font-mono text-[10px] text-slate-400">
              SHA-256: {sha256.slice(0, 18)}…{sha256.slice(-8)}
            </p>
          )}

          {(allowDownload || showVerifyLink) && (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {allowDownload && (
                <Button variant="outline" size="sm" type="button" onClick={handleDownloadStamp}>
                  <Download className="h-3.5 w-3.5" />
                  Unduh Stempel QR (PNG)
                </Button>
              )}
              {showVerifyLink && (
                <Link
                  href={verifyPath}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1E3A8A] hover:underline"
                >
                  Uji Halaman Verifikasi
                  <ExternalLink className="h-3 w-3" />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
