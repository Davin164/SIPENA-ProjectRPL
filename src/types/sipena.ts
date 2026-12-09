import type { SlotBookingStatus, SubmissionStatus, UserRole } from '@/lib/status';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organizationId?: string | null;
  organizationName?: string | null;
  organizationShort?: string | null;
  positionTitle: string;
  phone: string;
  signerCode?: string | null;
  qrColor?: string;
  showEmblem?: boolean;
  hasSignatureSpecimen: boolean;
  isActive: boolean;
}

export interface VenueItem {
  id: string;
  code: string;
  name: string;
  building: string;
  campusArea?: 'Bukit' | 'Indralaya' | 'Daring';
  capacity: number;
  isActive: boolean;
  activeBookingsCount: number;
}

export interface VenueSlotItem {
  id: string;
  venueId: string;
  venueName: string;
  date: string; // YYYY-MM-DD (Asia/Jakarta)
  startHour: number; // e.g. 8 = 08:00
  endHour: number; // e.g. 12 = 12:00
  timeLabel: string;
  status: SlotBookingStatus;
  title: string;
  reason?: string | null;
  organizationShort: string;
  submissionId?: string;
}

export interface SubmissionDocumentItem {
  id: string;
  type: 'PROPOSAL' | 'LPJ' | 'SPJ';
  version: number;
  fileName: string;
  fileSizeLabel: string;
  isSigned: boolean;
  signedStage?: string;
  sha256: string;
  storagePath?: string | null;
  uploadedAt: string;
  uploadedBy: string;
  notes: string;
}

export interface SubmissionSignatureItem {
  id: string;
  stage: 'PEMBINA' | 'BEM' | 'DEKANAT_PROPOSAL';
  signerName: string;
  signerTitle: string;
  signerCode?: string | null;
  signedAt: string;
  sha256: string;
  documentVersion: number;
}

export interface SubmissionTimelineItem {
  id: string;
  kind: 'STATUS' | 'REVIEW' | 'SIGNATURE';
  title: string;
  actor: string;
  role: string;
  timestamp: string;
  note?: string;
}

export interface SubmissionItem {
  id: string;
  code: string;
  title: string;
  description: string;
  category?: string;
  organizationId: string;
  organizationName: string;
  organizationShort: string;
  targetParticipants: number;
  eventMode: 'OFFLINE' | 'ONLINE' | 'HYBRID';
  onlineLink?: string;
  startAtIso?: string;
  endAtIso?: string;
  eventDateLabel: string;
  eventTimeLabel: string;
  venueId?: string | null;
  venueName: string;
  venueCode?: string;
  campusArea?: 'Bukit' | 'Indralaya' | 'Daring';
  slotStatus?: SlotBookingStatus;
  status: SubmissionStatus;
  phase: 'PROPOSAL' | 'LPJ';
  versionCount: number;
  approvalCycle: number;
  updatedAtLabel: string;
  waitingLabel?: string;
  revisionDeadlineDays?: number;
  lpjDeadlineLabel?: string;
  lpjOverdue?: boolean;
  latestRevisionNote?: {
    stage: string;
    reviewer: string;
    date: string;
    note: string;
  };
  pembinaNote?: string;
  bemNote?: string;
  rundown: Array<{ time: string; activity: string; pic: string }>;
  documents: SubmissionDocumentItem[];
  signatures: SubmissionSignatureItem[];
  timeline: SubmissionTimelineItem[];
}

export interface OrganizationItem {
  id: string;
  name: string;
  shortName: string;
  email: string;
  pembinaId?: string | null;
  pembina: string;
  submissionsCount: number;
  membersCount?: number;
  status: 'ACTIVE' | 'PENDING' | 'INACTIVE';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  href: string;
  kind: 'INFO' | 'ACTION' | 'WARNING' | 'SUCCESS';
  isRead: boolean;
  time: string;
}

export interface ActivityLogItem {
  id: string;
  time: string;
  actor: string;
  role: UserRole;
  action: string;
  entity: string;
  code: string;
  description: string;
  ip: string;
  hash?: string;
}

export type PublicEventPhase = 'ONGOING' | 'UPCOMING' | 'PAST';

export interface PublicCampusEvent {
  id: string;
  code: string;
  title: string;
  summary: string;
  category: string;
  organizationShort: string;
  organizationName: string;
  publishStatus: 'PUBLISHED';
  publishedAt: string;
  posterUrl: string;
  phase: PublicEventPhase;
  dayNumber: string;
  monthShort: string;
  year: string;
  dateLabel: string;
  timeLabel: string;
  venueName: string;
  campusArea: 'Bukit' | 'Indralaya' | 'Daring';
  mode: 'OFFLINE' | 'HYBRID' | 'ONLINE';
  participants: number;
  rundown: Array<{ time: string; activity: string; pic: string }>;
}
