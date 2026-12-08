'use client';

import { FileText, Trash2, UploadCloud } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { cn } from '@/lib/utils';

export function FileDropzone({
  label,
  hint = 'Hanya berkas PDF · Maksimal 10 MB',
  defaultFileName,
  defaultFileSize,
  accept = '.pdf,application/pdf',
  className,
}: {
  label: string;
  hint?: string;
  defaultFileName?: string;
  defaultFileSize?: string;
  accept?: string;
  className?: string;
}) {
  const [selectedName, setSelectedName] = useState<string | null>(defaultFileName ?? null);
  const [selectedSize, setSelectedSize] = useState<string | null>(defaultFileSize ?? null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = (file?: File) => {
    if (!file) return;
    setErrorMsg(null);
    const isPdf = accept.includes('pdf');
    if (isPdf && file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setErrorMsg(SYSTEM_MESSAGES.PDF_ONLY);
      return;
    }
    const maxBytes = isPdf ? 10 * 1024 * 1024 : 1 * 1024 * 1024;
    if (file.size > maxBytes) {
      setErrorMsg(isPdf ? SYSTEM_MESSAGES.MAX_SIZE_10MB : 'Ukuran berkas melebihi batas 1 MB');
      return;
    }
    setSelectedName(file.name);
    setSelectedSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
    toast.success(`Berkas "${file.name}" dipilih (mode pratinjau UI).`);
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
              <p className="text-xs text-slate-500">{selectedSize ?? 'PDF valid'} · Siap diunggah</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedName(null);
              setSelectedSize(null);
            }}
            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
            title="Hapus pilihan"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-[10px] border-2 border-dashed border-slate-300 bg-slate-50/60 px-5 py-7 text-center transition-colors hover:border-[#1E3A8A] hover:bg-blue-50/40">
          <UploadCloud className="h-8 w-8 text-[#1E3A8A]" />
          <p className="mt-2 text-sm font-semibold text-slate-800">
            Seret &amp; lepas berkas ke sini, atau <span className="text-[#1E3A8A] underline">pilih berkas</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">{hint}</p>
          <input
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
        </label>
      )}
      {errorMsg && <p className="text-xs font-semibold text-red-600">{errorMsg}</p>}
    </div>
  );
}
