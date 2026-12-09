import { z } from 'zod';

export const MAX_ORMAWA_ACCOUNTS_PER_ORG = 5;

export const loginSchema = z.object({
  email: z.string().trim().email('Format alamat email tidak valid'),
  password: z.string().min(1, 'Kata sandi wajib diisi'),
});

export const rundownItemSchema = z.object({
  time: z.string().trim().min(1, 'Waktu kegiatan wajib diisi'),
  activity: z.string().trim().min(1, 'Nama sesi kegiatan wajib diisi'),
  pic: z.string().trim().min(1, 'PIC wajib diisi'),
});

export const createSubmissionSchema = z
  .object({
    title: z.string().trim().min(5, 'Judul kegiatan minimal 5 karakter').max(200),
    description: z.string().trim().min(10, 'Deskripsi kegiatan minimal 10 karakter').max(2000),
    category: z.string().trim().min(2).max(60).default('Kegiatan'),
    eventMode: z.enum(['OFFLINE', 'HYBRID', 'ONLINE']),
    onlineLink: z.string().trim().url('Tautan daring harus berupa URL valid').optional().or(z.literal('')),
    targetParticipants: z.coerce.number().int().min(1, 'Target peserta minimal 1 orang').max(5000),
    venueId: z.string().trim().optional().nullable(),
    eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid (YYYY-MM-DD)'),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Format jam mulai tidak valid (HH:MM)'),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Format jam selesai tidak valid (HH:MM)'),
    rundown: z.array(rundownItemSchema).min(1, 'Minimal isi 1 baris susunan acara (rundown)'),
    proposalFileName: z.string().trim().min(1, 'Berkas proposal PDF wajib diunggah'),
    proposalFileSizeBytes: z.coerce.number().int().min(1).max(10 * 1024 * 1024, 'Ukuran berkas melebihi batas 10 MB'),
    proposalSha256: z.string().trim().min(16),
    proposalStoragePath: z.string().trim().optional().nullable(),
    posterUrl: z.string().trim().optional().nullable(),
    asDraft: z.boolean().optional().default(false),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: 'Jam selesai harus lebih besar dari jam mulai',
    path: ['endTime'],
  })
  .refine(
    (data) => data.eventMode === 'ONLINE' || Boolean(data.venueId && data.venueId.length > 0),
    {
      message: 'Gedung / ruangan wajib dipilih untuk kegiatan OFFLINE atau HYBRID',
      path: ['venueId'],
    },
  );

export const reviseSubmissionSchema = z.object({
  title: z.string().trim().min(5).max(200).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
  proposalFileName: z.string().trim().min(1, 'Berkas PDF revisi wajib diunggah'),
  proposalFileSizeBytes: z.coerce.number().int().min(1).max(10 * 1024 * 1024, 'Ukuran berkas melebihi batas 10 MB'),
  proposalSha256: z.string().trim().min(16),
  proposalStoragePath: z.string().trim().optional().nullable(),
  revisionSummary: z.string().trim().min(5, 'Ringkasan perbaikan wajib diisi').max(1000),
});

export const reviewDecisionSchema = z
  .object({
    decision: z.enum(['APPROVE', 'REVISE']),
    notes: z.string().trim().max(2000).optional().default(''),
    returnTo: z.enum(['SAME_STAGE', 'PEMBINA']).optional().default('SAME_STAGE'),
    signedQrConsent: z.boolean().optional().default(false),
    expectedUpdatedAt: z.string().optional(),
  })
  .refine((data) => data.decision !== 'REVISE' || data.notes.trim().length >= 5, {
    message: 'Catatan revisi wajib diisi minimal 5 karakter',
    path: ['notes'],
  })
  .refine((data) => data.decision !== 'APPROVE' || data.signedQrConsent === true, {
    message: 'Tanda tangan digital belum lengkap, proposal belum dapat diteruskan',
    path: ['signedQrConsent'],
  });

export const lpjSubmitSchema = z.object({
  lpjFileName: z.string().trim().min(1, 'Berkas LPJ (PDF) wajib diunggah'),
  lpjFileSizeBytes: z.coerce.number().int().min(1).max(10 * 1024 * 1024),
  lpjSha256: z.string().trim().min(16),
  lpjStoragePath: z.string().trim().optional().nullable(),
  spjFileName: z.string().trim().min(1, 'Berkas SPJ (PDF) wajib diunggah'),
  spjFileSizeBytes: z.coerce.number().int().min(1).max(10 * 1024 * 1024),
  spjSha256: z.string().trim().min(16),
  spjStoragePath: z.string().trim().optional().nullable(),
  notes: z.string().trim().max(1000).optional().default(''),
});

export const lpjVerifySchema = z
  .object({
    decision: z.enum(['ARCHIVE', 'REVISE']),
    notes: z.string().trim().max(2000).optional().default(''),
    checklistComplete: z.boolean().optional().default(false),
  })
  .refine((data) => data.decision !== 'REVISE' || data.notes.trim().length >= 5, {
    message: 'Catatan revisi LPJ/SPJ wajib diisi',
    path: ['notes'],
  })
  .refine((data) => data.decision !== 'ARCHIVE' || data.checklistComplete === true, {
    message: 'Pastikan seluruh kelengkapan LPJ, SPJ, dan dokumentasi telah dicentang',
    path: ['checklistComplete'],
  });

export const blockSlotSchema = z
  .object({
    venueId: z.string().trim().min(1, 'Gedung / ruangan wajib dipilih'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal wajib diisi'),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Jam mulai wajib diisi'),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Jam selesai wajib diisi'),
    title: z.string().trim().min(3, 'Nama agenda blokir minimal 3 karakter').max(180),
    reason: z.string().trim().max(500).optional().default('Agenda resmi fakultas'),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: 'Jam selesai harus lebih besar dari jam mulai',
    path: ['endTime'],
  });

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, 'Nama lengkap wajib diisi').max(150),
  positionTitle: z.string().trim().min(2, 'Jabatan wajib diisi').max(150),
  phone: z.string().trim().max(30).optional().default(''),
  signerCode: z.string().trim().max(60).optional().nullable(),
  qrColor: z.enum(['#1E3A8A', '#0F172A']).optional(),
  showEmblem: z.boolean().optional(),
});

export const createUserSchema = z
  .object({
    name: z.string().trim().min(2, 'Nama lengkap wajib diisi').max(150),
    email: z.string().trim().email('Format email tidak valid'),
    password: z.string().min(8, 'Kata sandi minimal 8 karakter').max(100),
    role: z.enum(['ORMAWA', 'PEMBINA', 'BEM', 'DEKANAT']),
    organizationId: z.string().trim().optional().nullable(),
    positionTitle: z.string().trim().min(2, 'Jabatan wajib diisi').max(150),
    phone: z.string().trim().max(30).optional().default(''),
    signerCode: z.string().trim().max(60).optional().nullable(),
  })
  .refine((data) => data.role !== 'ORMAWA' || Boolean(data.organizationId), {
    message: 'Organisasi / UKM wajib dipilih untuk akun ORMAWA',
    path: ['organizationId'],
  });

export const createOrganizationSchema = z.object({
  name: z.string().trim().min(3, 'Nama organisasi minimal 3 karakter').max(180),
  shortName: z.string().trim().min(2, 'Singkatan minimal 2 karakter').max(20),
  email: z.string().trim().email('Format email organisasi tidak valid'),
  pembinaId: z.string().uuid().optional().nullable(),
});

export const createVenueSchema = z.object({
  code: z.string().trim().min(2).max(30),
  name: z.string().trim().min(3).max(160),
  building: z.string().trim().min(3).max(160),
  campusArea: z.enum(['Bukit', 'Indralaya', 'Daring']),
  capacity: z.coerce.number().int().min(1).max(5000),
});

export const createPeriodSchema = z
  .object({
    name: z.string().trim().min(4).max(120),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    revisionDeadlineDays: z.coerce.number().int().min(1).max(60).default(14),
    lpjDeadlineDays: z.coerce.number().int().min(1).max(60).default(14),
    isActive: z.boolean().optional().default(false),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: 'Tanggal selesai periode harus setelah tanggal mulai',
    path: ['endDate'],
  });

export const updateSettingsSchema = z.object({
  universityName: z.string().trim().min(3).max(160),
  facultyName: z.string().trim().min(3).max(160),
  verifyBaseUrl: z.string().trim().url('URL verifikasi harus valid'),
  revisionDeadlineDays: z.coerce.number().int().min(1).max(60),
  lpjDeadlineDays: z.coerce.number().int().min(1).max(60),
  maxPdfSizeMb: z.coerce.number().int().min(1).max(25),
  autoReleaseHold: z.boolean(),
  emailNotifications: z.boolean(),
  publicAgendaEnabled: z.boolean(),
});
