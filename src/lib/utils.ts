import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEventLocation(venueName: string, campusArea: string): string {
  const venueLower = venueName.toLowerCase();
  const areaLower = campusArea.toLowerCase();
  if (areaLower === 'daring' || venueLower.includes('daring') || venueLower.includes('online')) {
    return venueName;
  }
  if (venueLower.includes(areaLower)) {
    return venueName;
  }
  return `${venueName}, Kampus ${campusArea}`;
}

export function formatCampusLabel(campusArea: string): string {
  return campusArea.toLowerCase() === 'daring' ? 'Online' : `Kampus ${campusArea}`;
}
