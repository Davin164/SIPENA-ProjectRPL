'use client';

import { AlertTriangle, CalendarX2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { SYSTEM_MESSAGES } from '@/lib/status';

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Konfirmasi',
  variant = 'primary',
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  variant?: 'primary' | 'danger' | 'success';
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button
            variant={variant}
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ConflictDialog({
  open,
  onOpenChange,
  venueName,
  requestedTime,
  conflictTitle,
  conflictOrg,
  conflictTime,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  venueName: string;
  requestedTime: string;
  conflictTitle: string;
  conflictOrg: string;
  conflictTime: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600">
            <CalendarX2 className="h-5 w-5" />
          </div>
          <DialogTitle>Jadwal Gedung Bentrok</DialogTitle>
          <DialogDescription>{SYSTEM_MESSAGES.SCHEDULE_CONFLICT}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 rounded-[10px] border border-red-200 bg-red-50/70 p-4 text-sm">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Gedung:</span>
            <span className="font-semibold text-slate-900">{venueName}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Pilihan Anda:</span>
            <span className="font-semibold text-red-700">{requestedTime}</span>
          </div>
          <hr className="border-red-200/70" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-red-700">
              Sudah Dikunci Oleh
            </p>
            <p className="mt-1 font-bold text-slate-900">{conflictTitle}</p>
            <p className="text-xs text-slate-600">
              {conflictOrg} · {conflictTime}
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="primary" onClick={() => onOpenChange(false)}>
            Pilih Ulang Slot Gedung
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ConcurrencyDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <DialogTitle>Data Sudah Diperbarui Pihak Lain</DialogTitle>
          <DialogDescription>{SYSTEM_MESSAGES.CONCURRENT_MODIFICATION}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="primary" onClick={() => onOpenChange(false)}>
            <RefreshCw className="h-4 w-4" />
            Muat Ulang Data
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
