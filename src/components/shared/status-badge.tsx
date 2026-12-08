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
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold leading-none',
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
      label: 'Slot Terkunci (HOLD)',
      cls: 'bg-amber-50 text-amber-800 border-amber-300',
    },
    CONFIRMED: {
      label: 'Slot Dikonfirmasi',
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    BLOCK: {
      label: 'Diblokir Dekanat',
      cls: 'bg-slate-200 text-slate-800 border-slate-300',
    },
    RELEASED: {
      label: 'Slot Dilepas',
      cls: 'bg-slate-100 text-slate-500 border-slate-200',
    },
  };

  const item = map[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
        item.cls,
      )}
    >
      {item.label}
    </span>
  );
}
