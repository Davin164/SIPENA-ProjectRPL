'use client';

import { FileText, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { cn } from '@/lib/utils';

export interface UploadedFileMeta {
  fileName: string;
  fileSizeBytes: number;
  sha256: string;
  storagePath: string;
}

export function FileDropzone({
  label,
  hint = 'Hanya berkas PDF · Maksimal 10 MB',
  defaultFileName,
  defaultFileSize,
  accept = '.pdf,application/pdf',
  uploadType = 'PROPOSAL',
  onFileSelected,
  className,
}: {
  label: string;
  hint?: string;
  defaultFileName?: string;
  defaultFileSize?: string;
  accept?: string;
  uploadType?: 'PROPOSAL' | 'LPJ' | 'SPJ';
  onFileSelected?: (meta: UploadedFileMeta | null) => void;
  className?: string;
}) {
  const [selectedName, setSelectedName] = useState<string | null>(defaultFileName ?? null);
  const [selectedSize, setSelectedSize] = useState<string | null>(defaultFileSize ?? null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = async (file?: File) => {
    if (!file) return;
    setErrorMsg(null);
    const isPdf = accept.includes('pdf');
    if (isPdf && file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setErrorMsg(SYSTEM_MESSAGES.PDF_ONLY);
      return;
    }
    const maxBytes = isPdf ? 10 * 1024 * 1024 : 1 * 1024 * 1024;
    if (file.size === 0 || file.size > maxBytes) {
      setErrorMsg(isPdf ? SYSTEM_MESSAGES.MAX_SIZE_10MB : 'Ukuran berkas melebihi batas 1 MB');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', uploadType);

      const res = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.sha256 || !payload?.storagePath) {
        const msg = payload?.error ?? 'Gagal mengunggah berkas PDF ke penyimpanan server';
        setErrorMsg(msg);
        toast.error(msg);
        onFileSelected?.(null);
        return;
      }

      const uploaded = payload as UploadedFileMeta;
      setSelectedName(uploaded.fileName);
      setSelectedSize(`${(uploaded.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB`);
      onFileSelected?.(uploaded);
      toast.success(`Berkas "${uploaded.fileName}" berhasil diunggah & di-hash SHA-256`);
    } catch {
      const msg = 'Gagal terhubung ke server unggah berkas';
      setErrorMsg(msg);
      toast.error(msg);
      onFileSelected?.(null);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-sm font-semibold text-slate-700">{label}</p>
      {selectedName ? (
        <div className="flex items-center justify-between gap-3 rounded-[10px] border border-emerald-200 bg-emerald-50/60 p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{selectedName}</p>
              <p className="text-xs text-slate-500">{selectedSize ?? 'PDF valid'} · Tersimpan aman</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedName(null);
              setSelectedSize(null);
              onFileSelected?.(null);
            }}
            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
            title="Hapus pilihan"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-[10px] border-2 border-dashed border-slate-300 bg-slate-50/60 px-5 py-7 text-center transition-colors hover:border-[#1E3A8A] hover:bg-blue-50/40">
          {uploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-[#1E3A8A]" />
          ) : (
            <UploadCloud className="h-8 w-8 text-[#1E3A8A]" />
          )}
          <p className="mt-2 text-sm font-semibold text-slate-800">
            {uploading ? (
              'Mengunggah & menghitung hash SHA-256...'
            ) : (
              <>
                Seret &amp; lepas berkas ke sini, atau{' '}
                <span className="text-[#1E3A8A] underline">pilih berkas</span>
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-slate-500">{hint}</p>
          <input
            type="file"
            accept={accept}
            disabled={uploading}
            className="hidden"
            onChange={(e) => void handleFileChange(e.target.files?.[0])}
          />
        </label>
      )}
      {errorMsg && <p className="text-xs font-semibold text-red-600">{errorMsg}</p>}
    </div>
  );
}
