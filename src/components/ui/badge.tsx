import * as React from 'react';
import { cn } from '@/lib/utils';

export function Badge({
  className,
  variant = 'default',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: 'default' | 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
}) {
  const styles: Record<string, string> = {
    default: 'bg-slate-100 text-slate-700 border-transparent',
    primary: 'bg-blue-50 text-[#1E3A8A] border-transparent',
    accent: 'bg-amber-50 text-amber-800 border-transparent',
    success: 'bg-emerald-50 text-emerald-700 border-transparent',
    warning: 'bg-amber-50 text-amber-800 border-transparent',
    danger: 'bg-red-50 text-red-700 border-transparent',
    info: 'bg-sky-50 text-sky-700 border-transparent',
    outline: 'bg-white text-slate-600 border-slate-200/80',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium',
        styles[variant],
        className,
      )}
      {...props}
    />
  );
}
