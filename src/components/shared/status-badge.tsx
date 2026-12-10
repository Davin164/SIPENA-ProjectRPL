import {
  Archive,
  CheckCircle2,
  Clock,
  FileEdit,
  Flag,
  FolderCheck,
  RotateCcw,
  Stamp,
  XCircle,
} from 'lucide-react';
import {
  SUBMISSION_STATUS_MAP,
  type SlotBookingStatus,
  type SubmissionStatus,
} from '@/lib/status';
import { cn } from '@/lib/utils';

const ICONS = {
  FileEdit,
  Clock,
  RotateCcw,
  Stamp,
  CheckCircle2,
  Flag,
  FolderCheck,
  Archive,
  XCircle,
};

export function StatusBadge({
  status,
  compact = false,
  className,
}: {
  status: SubmissionStatus;
  compact?: boolean;
  className?: string;
}) {
  const meta = SUBMISSION_STATUS_MAP[status];
  const Icon = ICONS[meta.icon];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium leading-none',
        meta.badgeClass,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
}

export function SlotStatusBadge({ status }: { status?: SlotBookingStatus }) {
  if (!status) return null;

  const map: Record<SlotBookingStatus, { label: string; cls: string }> = {
    HOLD: {
      label: 'Slot HOLD',
      cls: 'bg-amber-50 text-amber-800',
    },
    CONFIRMED: {
      label: 'Slot Terkonfirmasi',
      cls: 'bg-emerald-50 text-emerald-700',
    },
    BLOCK: {
      label: 'Diblokir Dekanat',
      cls: 'bg-slate-200/80 text-slate-700',
    },
    RELEASED: {
      label: 'Slot Dilepas',
      cls: 'bg-slate-100 text-slate-500',
    },
  };

  const item = map[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium',
        item.cls,
      )}
    >
      {item.label}
    </span>
  );
}
