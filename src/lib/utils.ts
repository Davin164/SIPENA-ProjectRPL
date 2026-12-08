import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function previewToastMessage(actionLabel: string): string {
  return `${actionLabel} — mode pratinjau UI (logika backend belum dihubungkan).`;
}
