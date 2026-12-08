'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export function HashText({
  value,
  truncate = true,
  className,
}: {
  value: string;
  truncate?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const display = truncate && value.length > 20 ? `${value.slice(0, 12)}…${value.slice(-8)}` : value;

  const handleCopy = () => {
    navigator.clipboard?.writeText(value).catch(() => undefined);
    setCopied(true);
    toast.success('Hash SHA-256 disalin ke clipboard');
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs text-slate-700',
        className,
      )}
    >
      <span className="break-all">{display}</span>
      <button
        type="button"
        onClick={handleCopy}
        className="rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
        title="Salin hash SHA-256"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </span>
  );
}
