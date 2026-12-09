import crypto from 'node:crypto';
import type { Prisma } from '@prisma/client';
import type { PublicEventPhase } from '@/lib/sample-data';

const TZ = 'Asia/Jakarta';

export function computeSha256Hex(input: Buffer | Uint8Array | string): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

export function formatDateId(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: TZ,
  }).format(date);
}

export function formatShortDateId(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: TZ,
  }).format(date);
}

export function formatTimeRangeWib(start: Date, end: Date): string {
  const fmt = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: TZ,
  });
  return `${fmt.format(start).replace(':', '.')} – ${fmt.format(end).replace(':', '.')} WIB`;
}

export function formatDateTimeWib(date: Date): string {
  const d = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: TZ,
  }).format(date);
  return `${d.replace(':', '.')} WIB`;
}

export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
  }
  return `${Math.round(bytes / 1024)} KB`;
}

export function getDayAndMonthParts(date: Date): {
  dayNumber: string;
  monthShort: string;
  year: string;
} {
  const dayNumber = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    timeZone: TZ,
  }).format(date);
  const monthShort = new Intl.DateTimeFormat('id-ID', {
    month: 'short',
    timeZone: TZ,
  })
    .format(date)
    .toUpperCase()
    .replace('.', '');
  const year = new Intl.DateTimeFormat('id-ID', {
    year: 'numeric',
    timeZone: TZ,
  }).format(date);
  return { dayNumber, monthShort, year };
}

export function computePublicEventPhase(
  startAt: Date,
  endAt: Date,
  status: string,
): PublicEventPhase {
  if (status === 'PELAKSANAAN') return 'ONGOING';
  if (status === 'SELESAI_ARSIP' || status === 'MENUNGGU_VERIFIKASI_LPJ_SPJ') return 'PAST';
  const now = new Date();
  if (now >= startAt && now <= endAt) return 'ONGOING';
  if (now > endAt) return 'PAST';
  return 'UPCOMING';
}

export function parseWibDateTime(dateStr: string, timeStr: string): Date {
  // Expected: dateStr = "2026-12-18", timeStr = "08:00"
  const normalizedTime = timeStr.length === 5 ? `${timeStr}:00` : timeStr;
  return new Date(`${dateStr}T${normalizedTime}+07:00`);
}

export function isSlotOverlapError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const msg = 'message' in err ? String((err as { message: unknown }).message) : '';
  const code = 'code' in err ? String((err as { code: unknown }).code) : '';
  return (
    code === '23P01' ||
    msg.includes('23P01') ||
    msg.includes('venue_slots_no_overlap') ||
    msg.includes('exclusion constraint')
  );
}

export function parseRundown(
  value: Prisma.JsonValue | null | undefined,
): Array<{ time: string; activity: string; pic: string }> {
  if (!Array.isArray(value)) return [];
  const rows: Array<{ time: string; activity: string; pic: string }> = [];
  for (const item of value) {
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      const obj = item as Record<string, unknown>;
      rows.push({
        time: String(obj.time ?? ''),
        activity: String(obj.activity ?? ''),
        pic: String(obj.pic ?? ''),
      });
    }
  }
  return rows;
}
