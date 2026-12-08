import { Check, RotateCcw, X } from 'lucide-react';
import { SUBMISSION_STATUS_MAP, type SubmissionStatus } from '@/lib/status';
import { cn } from '@/lib/utils';

const STAGES = [
  { key: 'DRAFT', label: 'Pengajuan', short: 'Ajukan' },
  { key: 'PEMBINA', label: 'Dosen Pembina', short: 'Pembina' },
  { key: 'BEM', label: 'BEM', short: 'BEM' },
  { key: 'DEKANAT', label: 'Dekanat', short: 'Dekanat' },
  { key: 'PELAKSANAAN', label: 'Pelaksanaan', short: 'Event' },
  { key: 'LPJ', label: 'LPJ / SPJ', short: 'LPJ' },
  { key: 'ARSIP', label: 'Arsip', short: 'Arsip' },
];

export function StageStepper({
  status,
  signatures,
}: {
  status: SubmissionStatus;
  signatures?: Array<{ stage: string; signerName: string; signedAt: string }>;
}) {
  const meta = SUBMISSION_STATUS_MAP[status];
  const isCancelled = status === 'DIBATALKAN';

  return (
    <div className="w-full overflow-x-auto pb-1">
      <div className="flex min-w-[640px] items-start justify-between gap-2">
        {STAGES.map((stage, idx) => {
          const isDone = !isCancelled && idx < meta.stepIndex;
          const isCurrent = !isCancelled && idx === meta.stepIndex;
          const isRev = isCurrent && meta.isRevision;

          const sigMatch =
            idx === 1
              ? signatures?.find((s) => s.stage === 'PEMBINA')
              : idx === 2
                ? signatures?.find((s) => s.stage === 'BEM')
                : idx === 3
                  ? signatures?.find((s) => s.stage === 'DEKANAT_PROPOSAL')
                  : undefined;

          return (
            <div key={stage.key} className="relative flex flex-1 flex-col items-center text-center">
              {idx > 0 && (
                <div
                  className={cn(
                    'absolute right-1/2 top-4 -z-0 h-0.5 w-full -translate-y-1/2',
                    isDone || isCurrent ? 'bg-[#1E3A8A]' : 'bg-slate-200',
                    isRev && 'bg-amber-400',
                  )}
                />
              )}

              <div
                className={cn(
                  'relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-all',
                  isDone && 'border-emerald-600 bg-emerald-600 text-white',
                  isCurrent &&
                    !isRev &&
                    'border-[#1E3A8A] bg-[#1E3A8A] text-white ring-4 ring-blue-100',
                  isRev && 'border-amber-500 bg-amber-500 text-white ring-4 ring-amber-100',
                  !isDone && !isCurrent && !isCancelled && 'border-slate-200 bg-white text-slate-400',
                  isCancelled && 'border-red-200 bg-red-50 text-red-500',
                )}
              >
                {isDone ? (
                  <Check className="h-4 w-4 stroke-[2.5]" />
                ) : isRev ? (
                  <RotateCcw className="h-3.5 w-3.5" />
                ) : isCancelled && idx === 0 ? (
                  <X className="h-4 w-4" />
                ) : (
                  idx + 1
                )}
              </div>

              <span
                className={cn(
                  'mt-2 text-xs font-semibold',
                  isCurrent ? 'text-[#1E3A8A]' : isDone ? 'text-slate-800' : 'text-slate-400',
                  isRev && 'text-amber-700',
                )}
              >
                {stage.label}
              </span>

              {sigMatch && (
                <span className="mt-0.5 max-w-[115px] truncate text-[10px] text-slate-500">
                  TTD · {sigMatch.signedAt.split('·')[0]?.trim()}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MiniStageStepper({ status }: { status: SubmissionStatus }) {
  const meta = SUBMISSION_STATUS_MAP[status];
  const dots = ['P', 'B', 'D', 'L']; // Pembina, BEM, Dekanat, LPJ

  return (
    <div className="inline-flex items-center gap-1" title={meta.label}>
      {dots.map((label, i) => {
        const stageIdx = i === 3 ? 5 : i + 1;
        const done = status !== 'DIBATALKAN' && meta.stepIndex > stageIdx;
        const active = status !== 'DIBATALKAN' && meta.stepIndex === stageIdx;
        const rev = active && meta.isRevision;

        return (
          <span
            key={label}
            className={cn(
              'flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold',
              done && 'bg-emerald-600 text-white',
              active && !rev && 'bg-[#1E3A8A] text-white',
              rev && 'bg-amber-500 text-white',
              !done && !active && 'bg-slate-100 text-slate-400',
            )}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}
