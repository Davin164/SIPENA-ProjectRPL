export type UserRole = 'ORMAWA' | 'PEMBINA' | 'BEM' | 'DEKANAT';

export type SubmissionStatus =
  | 'DRAFT'
  | 'REVIEW_PEMBINA'
  | 'REVISI_PEMBINA'
  | 'REVIEW_BEM'
  | 'REVISI_BEM'
  | 'REVIEW_DEKANAT'
  | 'REVISI_DEKANAT'
  | 'DISETUJUI'
  | 'PELAKSANAAN'
  | 'MENUNGGU_VERIFIKASI_LPJ_SPJ'
  | 'REVISI_LPJ_SPJ'
  | 'SELESAI_ARSIP'
  | 'DIBATALKAN';

export type SlotBookingStatus = 'HOLD' | 'CONFIRMED' | 'BLOCK' | 'RELEASED';

export interface StatusMeta {
  label: string;
  shortLabel: string;
  badgeClass: string;
  dotClass: string;
  icon:
    | 'FileEdit'
    | 'Clock'
    | 'RotateCcw'
    | 'Stamp'
    | 'CheckCircle2'
    | 'Flag'
    | 'FolderCheck'
    | 'Archive'
    | 'XCircle';
  stepIndex: number; // 0..6 for StageStepper
  isRevision?: boolean;
}

export const SUBMISSION_STATUS_MAP: Record<SubmissionStatus, StatusMeta> = {
  DRAFT: {
    label: 'Draft',
    shortLabel: 'Draft',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-500',
    icon: 'FileEdit',
    stepIndex: 0,
  },
  REVIEW_PEMBINA: {
    label: 'Ditelaah Dosen Pembina',
    shortLabel: 'Review Pembina',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    dotClass: 'bg-sky-600',
    icon: 'Clock',
    stepIndex: 1,
  },
  REVISI_PEMBINA: {
    label: 'Revisi dari Pembina',
    shortLabel: 'Revisi Pembina',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    icon: 'RotateCcw',
    stepIndex: 1,
    isRevision: true,
  },
  REVIEW_BEM: {
    label: 'Ditelaah BEM',
    shortLabel: 'Review BEM',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    dotClass: 'bg-sky-600',
    icon: 'Clock',
    stepIndex: 2,
  },
  REVISI_BEM: {
    label: 'Revisi dari BEM',
    shortLabel: 'Revisi BEM',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    icon: 'RotateCcw',
    stepIndex: 2,
    isRevision: true,
  },
  REVIEW_DEKANAT: {
    label: 'Menunggu Pengesahan Dekanat',
    shortLabel: 'Pengesahan Dekanat',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    dotClass: 'bg-violet-600',
    icon: 'Stamp',
    stepIndex: 3,
  },
  REVISI_DEKANAT: {
    label: 'Revisi dari Dekanat',
    shortLabel: 'Revisi Dekanat',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    icon: 'RotateCcw',
    stepIndex: 3,
    isRevision: true,
  },
  DISETUJUI: {
    label: 'Disetujui',
    shortLabel: 'Disetujui',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-600',
    icon: 'CheckCircle2',
    stepIndex: 4,
  },
  PELAKSANAAN: {
    label: 'Sedang Berlangsung',
    shortLabel: 'Pelaksanaan',
    badgeClass: 'bg-blue-50 text-[#1E3A8A] border-blue-200',
    dotClass: 'bg-[#1E3A8A]',
    icon: 'Flag',
    stepIndex: 4,
  },
  MENUNGGU_VERIFIKASI_LPJ_SPJ: {
    label: 'LPJ/SPJ Diverifikasi',
    shortLabel: 'Verifikasi LPJ',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    dotClass: 'bg-sky-600',
    icon: 'FolderCheck',
    stepIndex: 5,
  },
  REVISI_LPJ_SPJ: {
    label: 'Revisi LPJ/SPJ',
    shortLabel: 'Revisi LPJ',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    icon: 'RotateCcw',
    stepIndex: 5,
    isRevision: true,
  },
  SELESAI_ARSIP: {
    label: 'Selesai & Diarsipkan',
    shortLabel: 'Selesai & Arsip',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    dotClass: 'bg-emerald-800',
    icon: 'Archive',
    stepIndex: 6,
  },
  DIBATALKAN: {
    label: 'Dibatalkan',
    shortLabel: 'Dibatalkan',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotClass: 'bg-red-600',
    icon: 'XCircle',
    stepIndex: -1,
  },
};

export const ROLE_LABELS: Record<UserRole, { name: string; short: string; badgeClass: string }> = {
  ORMAWA: {
    name: 'Organisasi / UKM',
    short: 'ORMAWA',
    badgeClass: 'bg-blue-50 text-[#1E3A8A] border-blue-200',
  },
  PEMBINA: {
    name: 'Dosen Pembina',
    short: 'Pembina',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  BEM: {
    name: 'BEM Fasilkom',
    short: 'BEM',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  DEKANAT: {
    name: 'Dekanat Fasilkom',
    short: 'Dekanat',
    badgeClass: 'bg-violet-50 text-violet-800 border-violet-200',
  },
};

export const SYSTEM_MESSAGES = {
  EMAIL_TAKEN: 'Email sudah digunakan',
  INVALID_CREDENTIALS: 'Email atau password salah',
  EMAIL_NOT_VERIFIED: 'Akun belum terverifikasi. Silakan periksa email Anda',
  ACCOUNT_INACTIVE: 'Akun tidak aktif. Silakan hubungi pihak Dekanat',
  REQUIRED_FIELD: 'Kolom ini wajib diisi',
  PDF_ONLY: 'Berkas harus berformat PDF',
  MAX_SIZE_10MB: 'Ukuran berkas melebihi batas 10 MB',
  REVISION_NOTES_REQUIRED: 'Catatan revisi wajib diisi',
  SIGNATURE_REQUIRED: 'Tanda tangan digital belum lengkap, proposal belum dapat diteruskan',
  LPJ_NOT_ALLOWED: 'LPJ/SPJ hanya dapat diajukan setelah kegiatan selesai',
  FORBIDDEN: 'Anda tidak memiliki akses ke halaman ini',
  MASTER_IN_USE: 'Data masih digunakan dan tidak dapat dihapus',
  OUTSIDE_PERIOD: 'Pengajuan di luar periode yang ditetapkan Dekanat',
  SCHEDULE_CONFLICT:
    'Jadwal bentrok dengan kegiatan atau blokir gedung lain pada tempat dan jam yang sama',
  CONCURRENT_MODIFICATION:
    'Pengajuan ini sudah diproses atau diubah pihak lain. Silakan muat ulang',
} as const;
