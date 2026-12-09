import type { SlotBookingStatus, SubmissionStatus, UserRole } from './status';

export interface SampleUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organizationName?: string;
  organizationShort?: string;
  positionTitle: string;
  phone: string;
  hasSignatureSpecimen: boolean;
  isActive: boolean;
}

export interface SampleVenue {
  id: string;
  code: string;
  name: string;
  building: string;
  capacity: number;
  isActive: boolean;
  activeBookingsCount: number;
}

export interface SampleVenueSlot {
  id: string;
  venueId: string;
  venueName: string;
  date: string; // YYYY-MM-DD
  startHour: number; // e.g. 8 = 08:00
  endHour: number; // e.g. 12 = 12:00
  timeLabel: string;
  status: SlotBookingStatus;
  title: string;
  organizationShort: string;
  submissionId?: string;
}

export interface SampleSubmission {
  id: string;
  code: string;
  title: string;
  description: string;
  organizationId: string;
  organizationName: string;
  organizationShort: string;
  targetParticipants: number;
  eventMode: 'OFFLINE' | 'ONLINE' | 'HYBRID';
  onlineLink?: string;
  eventDateLabel: string;
  eventTimeLabel: string;
  venueName: string;
  venueCode?: string;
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
  documents: Array<{
    id: string;
    type: 'PROPOSAL' | 'LPJ' | 'SPJ';
    version: number;
    fileName: string;
    fileSizeLabel: string;
    isSigned: boolean;
    signedStage?: string;
    sha256: string;
    uploadedAt: string;
    uploadedBy: string;
    notes: string;
  }>;
  signatures: Array<{
    id: string;
    stage: 'PEMBINA' | 'BEM' | 'DEKANAT_PROPOSAL';
    signerName: string;
    signerTitle: string;
    signedAt: string;
    sha256: string;
    documentVersion: number;
  }>;
  timeline: Array<{
    id: string;
    kind: 'STATUS' | 'REVIEW' | 'SIGNATURE';
    title: string;
    actor: string;
    role: string;
    timestamp: string;
    note?: string;
  }>;
}

export const SAMPLE_ROLE_USERS: Record<UserRole, SampleUser> = {
  ORMAWA: {
    id: 'usr-ormawa-1',
    name: 'Adelia Innaa Pertiwi',
    email: 'himsi@fasilkom.unsri.ac.id',
    role: 'ORMAWA',
    organizationName: 'Himpunan Mahasiswa Sistem Informasi (HIMSI)',
    organizationShort: 'HIMSI',
    positionTitle: 'Ketua Pelaksana Program Kerja',
    phone: '0812-7310-4421',
    hasSignatureSpecimen: false,
    isActive: true,
  },
  PEMBINA: {
    id: 'usr-pembina-1',
    name: 'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
    email: 'pembina1@fasilkom.unsri.ac.id',
    role: 'PEMBINA',
    positionTitle: 'Dosen Pembina Kemahasiswaan SI',
    phone: '0811-7812-9001',
    hasSignatureSpecimen: true,
    isActive: true,
  },
  BEM: {
    id: 'usr-bem-1',
    name: 'Davin Gabriel Jonathan',
    email: 'bem@fasilkom.unsri.ac.id',
    role: 'BEM',
    positionTitle: 'Ketua BEM KM Fasilkom Unsri',
    phone: '0852-6610-1284',
    hasSignatureSpecimen: true,
    isActive: true,
  },
  DEKANAT: {
    id: 'usr-dekanat-1',
    name: 'Dr. Wakil Dekan III Kemahasiswaan',
    email: 'dekanat@fasilkom.unsri.ac.id',
    role: 'DEKANAT',
    positionTitle: 'Wakil Dekan Bidang Kemahasiswaan & Alumni',
    phone: '0711-379249',
    hasSignatureSpecimen: true,
    isActive: true,
  },
};

export const SAMPLE_VENUES: SampleVenue[] = [
  {
    id: 'ven-1',
    code: 'AULA-BUKIT',
    name: 'Aula Utama Fasilkom Bukit',
    building: 'Gedung Fasilkom Kampus Bukit',
    capacity: 250,
    isActive: true,
    activeBookingsCount: 4,
  },
  {
    id: 'ven-2',
    code: 'AUD-IND',
    name: 'Auditorium Fasilkom Indralaya',
    building: 'Gedung Utama Fasilkom Indralaya',
    capacity: 300,
    isActive: true,
    activeBookingsCount: 3,
  },
  {
    id: 'ven-3',
    code: 'R-SEM-2',
    name: 'Ruang Seminar Lantai 2',
    building: 'Gedung Diklat Fasilkom Bukit',
    capacity: 80,
    isActive: true,
    activeBookingsCount: 2,
  },
  {
    id: 'ven-4',
    code: 'LAB-RPL',
    name: 'Laboratorium Rekayasa Perangkat Lunak',
    building: 'Gedung Lab Fasilkom Indralaya',
    capacity: 45,
    isActive: true,
    activeBookingsCount: 2,
  },
  {
    id: 'ven-5',
    code: 'LAP-FASILKOM',
    name: 'Halaman & Area Terbuka Fasilkom',
    building: 'Area Terbuka Kampus Bukit',
    capacity: 400,
    isActive: true,
    activeBookingsCount: 1,
  },
];

export const SAMPLE_VENUE_SLOTS: SampleVenueSlot[] = [
  {
    id: 'slot-1',
    venueId: 'ven-1',
    venueName: 'Aula Utama Fasilkom Bukit',
    date: '2026-12-18',
    startHour: 8,
    endHour: 12,
    timeLabel: '08.00 – 12.00 WIB',
    status: 'CONFIRMED',
    title: 'Seminar Nasional Rekayasa Perangkat Lunak 2026',
    organizationShort: 'HIMSI',
    submissionId: 'sub-1',
  },
  {
    id: 'slot-2',
    venueId: 'ven-1',
    venueName: 'Aula Utama Fasilkom Bukit',
    date: '2026-12-18',
    startHour: 13,
    endHour: 16,
    timeLabel: '13.00 – 16.00 WIB',
    status: 'HOLD',
    title: 'Workshop UI/UX Design Sprint Fasilkom',
    organizationShort: 'HMIF',
    submissionId: 'sub-2',
  },
  {
    id: 'slot-3',
    venueId: 'ven-2',
    venueName: 'Auditorium Fasilkom Indralaya',
    date: '2026-12-18',
    startHour: 9,
    endHour: 15,
    timeLabel: '09.00 – 15.00 WIB',
    status: 'BLOCK',
    title: 'Blokir Dekanat: Yudisium & Pengukuhan Lulusan',
    organizationShort: 'DEKANAT',
  },
  {
    id: 'slot-4',
    venueId: 'ven-3',
    venueName: 'Ruang Seminar Lantai 2',
    date: '2026-12-18',
    startHour: 10,
    endHour: 13,
    timeLabel: '10.00 – 13.00 WIB',
    status: 'HOLD',
    title: 'Pelatihan Dasar Robotika & Mikrokontroler',
    organizationShort: 'ROBOTIKA',
    submissionId: 'sub-4',
  },
  {
    id: 'slot-5',
    venueId: 'ven-4',
    venueName: 'Laboratorium Rekayasa Perangkat Lunak',
    date: '2026-12-18',
    startHour: 14,
    endHour: 18,
    timeLabel: '14.00 – 18.00 WIB',
    status: 'CONFIRMED',
    title: 'Competitive Programming Bootcamp',
    organizationShort: 'HMIF',
    submissionId: 'sub-5',
  },
];

export const SAMPLE_SUBMISSIONS: SampleSubmission[] = [
  {
    id: 'sub-1',
    code: 'EVT-2026-0014',
    title: 'Seminar Nasional Rekayasa Perangkat Lunak 2026',
    description:
      'Seminar nasional membahas arsitektur sistem modern, AI engineering, dan praktik kolaborasi industri bagi mahasiswa Fakultas Ilmu Komputer.',
    organizationId: 'org-1',
    organizationName: 'Himpunan Mahasiswa Sistem Informasi (HIMSI)',
    organizationShort: 'HIMSI',
    targetParticipants: 220,
    eventMode: 'HYBRID',
    onlineLink: 'https://zoom.us/j/9812746123',
    eventDateLabel: 'Jum, 18 Des 2026',
    eventTimeLabel: '08.00 – 12.00 WIB',
    venueName: 'Aula Utama Fasilkom Bukit',
    venueCode: 'AULA-BUKIT',
    slotStatus: 'CONFIRMED',
    status: 'DISETUJUI',
    phase: 'PROPOSAL',
    versionCount: 2,
    approvalCycle: 1,
    updatedAtLabel: '2 jam lalu',
    lpjDeadlineLabel: 'Jum, 1 Jan 2027',
    pembinaNote: 'Substansi narasumber dan jadwal acara sudah sesuai kurikulum Prodi SI.',
    bemNote: 'Kegiatan mendukung program kerja kolaboratif fakultas, direkomendasikan disahkan.',
    rundown: [
      { time: '08.00 – 08.30', activity: 'Registrasi Peserta & Pembukaan', pic: 'Divisi Acara' },
      { time: '08.30 – 09.00', activity: 'Sambutan Dekan & Ketua HIMSI', pic: 'MC & Protokoler' },
      { time: '09.00 – 11.15', activity: 'Sesi Materi & Diskusi Panel', pic: 'Moderator' },
      { time: '11.15 – 12.00', activity: 'Tanya Jawab, Penyerahan Plakat & Penutupan', pic: 'Divisi Acara' },
    ],
    documents: [
      {
        id: 'doc-101',
        type: 'PROPOSAL',
        version: 2,
        fileName: 'Proposal-Semnas-RPL-2026-v2-signed-dekanat.pdf',
        fileSizeLabel: '2,4 MB',
        isSigned: true,
        signedStage: 'Dekanat (Final — 3 TTD)',
        sha256: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
        uploadedAt: '8 Des 2026 · 14.10 WIB',
        uploadedBy: 'Dr. Wakil Dekan III Kemahasiswaan',
        notes: 'Lembar pengesahan lengkap (Pembina, BEM, Dekanat) beserta QR verifikasi.',
      },
      {
        id: 'doc-100',
        type: 'PROPOSAL',
        version: 2,
        fileName: 'Proposal-Semnas-RPL-2026-v2.pdf',
        fileSizeLabel: '2,1 MB',
        isSigned: false,
        sha256: '3c9c03d6008a5adf42c2a55dd4a1a9f27a98c4d9c09d8b5b92df56c2a1e47f10',
        uploadedAt: '6 Des 2026 · 09.40 WIB',
        uploadedBy: 'Adelia Innaa Pertiwi',
        notes: 'Revisi daftar panitia dan perbaikan jadwal sesi panel.',
      },
      {
        id: 'doc-099',
        type: 'PROPOSAL',
        version: 1,
        fileName: 'Proposal-Semnas-RPL-2026-v1.pdf',
        fileSizeLabel: '1,9 MB',
        isSigned: false,
        sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        uploadedAt: '3 Des 2026 · 16.20 WIB',
        uploadedBy: 'Adelia Innaa Pertiwi',
        notes: 'Pengajuan awal proposal kegiatan.',
      },
    ],
    signatures: [
      {
        id: '11111111-1111-4111-8111-111111111111',
        stage: 'PEMBINA',
        signerName: 'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
        signerTitle: 'Dosen Pembina Kemahasiswaan SI',
        signedAt: '6 Des 2026 · 15.05 WIB',
        sha256: 'a91f34d2c7e09451b1b6d119323aa991234ff09c9901d8312aa44b91c09e2f01',
        documentVersion: 2,
      },
      {
        id: '22222222-2222-4222-8222-222222222222',
        stage: 'BEM',
        signerName: 'Davin Gabriel Jonathan',
        signerTitle: 'Ketua BEM KM Fasilkom Unsri',
        signedAt: '7 Des 2026 · 11.20 WIB',
        sha256: 'c451ab88e01f234b6691cc45a98b100f8892a31c9002e4418d99a2038f1a7b11',
        documentVersion: 2,
      },
      {
        id: '33333333-3333-4333-8333-333333333333',
        stage: 'DEKANAT_PROPOSAL',
        signerName: 'Dr. Wakil Dekan III Kemahasiswaan',
        signerTitle: 'Wakil Dekan Bidang Kemahasiswaan & Alumni',
        signedAt: '8 Des 2026 · 14.10 WIB',
        sha256: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
        documentVersion: 2,
      },
    ],
    timeline: [
      {
        id: 'tl-1',
        kind: 'STATUS',
        title: 'Pengajuan dikirim ke Dosen Pembina (Slot Aula dikunci HOLD)',
        actor: 'Adelia Innaa Pertiwi',
        role: 'ORMAWA',
        timestamp: '3 Des 2026 · 16.25 WIB',
      },
      {
        id: 'tl-2',
        kind: 'REVIEW',
        title: 'Dosen Pembina meminta revisi',
        actor: 'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
        role: 'PEMBINA',
        timestamp: '5 Des 2026 · 10.12 WIB',
        note: 'Lengkapi susunan panitia inti dan pastikan durasi sesi panel tidak melewati pukul 12.00.',
      },
      {
        id: 'tl-3',
        kind: 'STATUS',
        title: 'Revisi v2 diunggah & dikirim ulang',
        actor: 'Adelia Innaa Pertiwi',
        role: 'ORMAWA',
        timestamp: '6 Des 2026 · 09.42 WIB',
      },
      {
        id: 'tl-4',
        kind: 'SIGNATURE',
        title: 'Disetujui, ditandatangani & diteruskan ke BEM',
        actor: 'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
        role: 'PEMBINA',
        timestamp: '6 Des 2026 · 15.05 WIB',
        note: 'Substansi narasumber dan jadwal acara sudah sesuai kurikulum Prodi SI.',
      },
      {
        id: 'tl-5',
        kind: 'SIGNATURE',
        title: 'Disetujui, ditandatangani & diteruskan ke Dekanat',
        actor: 'Davin Gabriel Jonathan',
        role: 'BEM',
        timestamp: '7 Des 2026 · 11.20 WIB',
      },
      {
        id: 'tl-6',
        kind: 'SIGNATURE',
        title: 'Disetujui Final & Ditandatangani Dekanat (Slot CONFIRMED)',
        actor: 'Dr. Wakil Dekan III Kemahasiswaan',
        role: 'DEKANAT',
        timestamp: '8 Des 2026 · 14.10 WIB',
      },
    ],
  },
  {
    id: 'sub-2',
    code: 'EVT-2026-0015',
    title: 'Workshop UI/UX Design Sprint Fasilkom',
    description:
      'Pelatihan praktik perancangan antarmuka web dan mobile menggunakan Figma selama satu hari bersama praktisi desain produk.',
    organizationId: 'org-2',
    organizationName: 'Himpunan Mahasiswa Informatika (HMIF)',
    organizationShort: 'HMIF',
    targetParticipants: 120,
    eventMode: 'OFFLINE',
    eventDateLabel: 'Jum, 18 Des 2026',
    eventTimeLabel: '13.00 – 16.00 WIB',
    venueName: 'Aula Utama Fasilkom Bukit',
    venueCode: 'AULA-BUKIT',
    slotStatus: 'HOLD',
    status: 'REVIEW_BEM',
    phase: 'PROPOSAL',
    versionCount: 1,
    approvalCycle: 1,
    updatedAtLabel: '5 jam lalu',
    waitingLabel: 'Menunggu 1 hari',
    pembinaNote: 'Proposal rapi, rundown jelas, TTD Pembina sudah disematkan.',
    rundown: [
      { time: '13.00 – 13.30', activity: 'Pembukaan & Pengenalan Design Sprint', pic: 'Ketua Pelaksana' },
      { time: '13.30 – 15.30', activity: 'Hands-on Wireframing & Prototyping', pic: 'Pemateri' },
      { time: '15.30 – 16.00', activity: 'Presentasi Kelompok & Penutupan', pic: 'Divisi Acara' },
    ],
    documents: [
      {
        id: 'doc-201',
        type: 'PROPOSAL',
        version: 1,
        fileName: 'Proposal-Design-Sprint-HMIF-v1-signed-pembina.pdf',
        fileSizeLabel: '3,1 MB',
        isSigned: true,
        signedStage: 'Dosen Pembina (1 TTD)',
        sha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
        uploadedAt: '7 Des 2026 · 16.00 WIB',
        uploadedBy: 'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
        notes: 'Sudah ditandatangani Dosen Pembina, menunggu telaah BEM.',
      },
    ],
    signatures: [
      {
        id: '44444444-4444-4444-8444-444444444444',
        stage: 'PEMBINA',
        signerName: 'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
        signerTitle: 'Dosen Pembina Kemahasiswaan SI',
        signedAt: '7 Des 2026 · 16.00 WIB',
        sha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
        documentVersion: 1,
      },
    ],
    timeline: [
      {
        id: 'tl-21',
        kind: 'STATUS',
        title: 'Pengajuan dikirim ke Dosen Pembina (Slot dikunci HOLD)',
        actor: 'Pengurus HMIF',
        role: 'ORMAWA',
        timestamp: '6 Des 2026 · 11.00 WIB',
      },
      {
        id: 'tl-22',
        kind: 'SIGNATURE',
        title: 'Disetujui, ditandatangani & diteruskan ke BEM',
        actor: 'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
        role: 'PEMBINA',
        timestamp: '7 Des 2026 · 16.00 WIB',
        note: 'Proposal rapi, rundown jelas, TTD Pembina sudah disematkan.',
      },
    ],
  },
  {
    id: 'sub-3',
    code: 'EVT-2026-0016',
    title: 'Fasilkom Career & Internship Fair 2027',
    description:
      'Pameran karier, bedah CV, dan rekrutmen magang teknologi bersama perusahaan mitra regional Sumatera Selatan.',
    organizationId: 'org-1',
    organizationName: 'Himpunan Mahasiswa Sistem Informasi (HIMSI)',
    organizationShort: 'HIMSI',
    targetParticipants: 350,
    eventMode: 'OFFLINE',
    eventDateLabel: 'Sab, 16 Jan 2027',
    eventTimeLabel: '08.30 – 16.00 WIB',
    venueName: 'Halaman & Area Terbuka Fasilkom',
    venueCode: 'LAP-FASILKOM',
    slotStatus: 'HOLD',
    status: 'REVISI_BEM',
    phase: 'PROPOSAL',
    versionCount: 1,
    approvalCycle: 1,
    updatedAtLabel: '1 hari lalu',
    revisionDeadlineDays: 11,
    latestRevisionNote: {
      stage: 'BEM',
      reviewer: 'Davin Gabriel Jonathan',
      date: '7 Des 2026 · 18.15 WIB',
      note: 'Mohon lampirkan surat kesediaan minimal 3 mitra perusahaan di halaman lampiran PDF dan perjelas alur registrasi peserta.',
    },
    rundown: [
      { time: '08.30 – 09.30', activity: 'Pembukaan & Keynote Industri', pic: 'Divisi Acara' },
      { time: '09.30 – 15.00', activity: 'Expo Booth & CV Review', pic: 'Divisi Humas' },
      { time: '15.00 – 16.00', activity: 'Penutupan', pic: 'Divisi Acara' },
    ],
    documents: [
      {
        id: 'doc-301',
        type: 'PROPOSAL',
        version: 1,
        fileName: 'Proposal-Career-Fair-HIMSI-v1.pdf',
        fileSizeLabel: '4,6 MB',
        isSigned: false,
        sha256: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
        uploadedAt: '4 Des 2026 · 13.00 WIB',
        uploadedBy: 'Adelia Innaa Pertiwi',
        notes: 'Pengajuan awal Career Fair 2027.',
      },
    ],
    signatures: [
      {
        id: '55555555-5555-4555-8555-555555555555',
        stage: 'PEMBINA',
        signerName: 'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
        signerTitle: 'Dosen Pembina Kemahasiswaan SI',
        signedAt: '6 Des 2026 · 10.00 WIB',
        sha256: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
        documentVersion: 1,
      },
    ],
    timeline: [
      {
        id: 'tl-31',
        kind: 'STATUS',
        title: 'Pengajuan dikirim ke Dosen Pembina',
        actor: 'Adelia Innaa Pertiwi',
        role: 'ORMAWA',
        timestamp: '4 Des 2026 · 13.05 WIB',
      },
      {
        id: 'tl-32',
        kind: 'REVIEW',
        title: 'BEM meminta revisi (kembali ke tahap BEM)',
        actor: 'Davin Gabriel Jonathan',
        role: 'BEM',
        timestamp: '7 Des 2026 · 18.15 WIB',
        note: 'Mohon lampirkan surat kesediaan minimal 3 mitra perusahaan di halaman lampiran PDF dan perjelas alur registrasi peserta.',
      },
    ],
  },
  {
    id: 'sub-4',
    code: 'EVT-2026-0017',
    title: 'Pelatihan Dasar Robotika & Mikrokontroler',
    description:
      'Pelatihan merakit sensor ultrasonik dan pemrograman ESP32 untuk anggota baru UKM Robotika.',
    organizationId: 'org-3',
    organizationName: 'UKM Robotika & IoT Fasilkom',
    organizationShort: 'ROBOTIKA',
    targetParticipants: 60,
    eventMode: 'OFFLINE',
    eventDateLabel: 'Jum, 18 Des 2026',
    eventTimeLabel: '10.00 – 13.00 WIB',
    venueName: 'Ruang Seminar Lantai 2',
    venueCode: 'R-SEM-2',
    slotStatus: 'HOLD',
    status: 'REVIEW_PEMBINA',
    phase: 'PROPOSAL',
    versionCount: 1,
    approvalCycle: 1,
    updatedAtLabel: '6 jam lalu',
    waitingLabel: 'Menunggu 2 hari',
    rundown: [
      { time: '10.00 – 10.30', activity: 'Pengenalan Komponen ESP32', pic: 'Mentor IoT' },
      { time: '10.30 – 12.30', activity: 'Praktik Perakitan & Coding', pic: 'Asisten Lab' },
      { time: '12.30 – 13.00', activity: 'Uji Coba & Evaluasi', pic: 'Ketua UKM' },
    ],
    documents: [
      {
        id: 'doc-401',
        type: 'PROPOSAL',
        version: 1,
        fileName: 'Proposal-Pelatihan-Robotika-v1.pdf',
        fileSizeLabel: '1,8 MB',
        isSigned: false,
        sha256: '7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451',
        uploadedAt: '6 Des 2026 · 14.30 WIB',
        uploadedBy: 'Pengurus UKM Robotika',
        notes: 'Proposal pelatihan dasar robotika semester ganjil.',
      },
    ],
    signatures: [],
    timeline: [
      {
        id: 'tl-41',
        kind: 'STATUS',
        title: 'Pengajuan dikirim ke Dosen Pembina (Slot dikunci HOLD)',
        actor: 'Pengurus UKM Robotika',
        role: 'ORMAWA',
        timestamp: '6 Des 2026 · 14.32 WIB',
      },
    ],
  },
  {
    id: 'sub-5',
    code: 'EVT-2026-0013',
    title: 'Competitive Programming Bootcamp',
    description:
      'Latihan intensif algoritma, struktur data, dan persiapan GEMASTIK bidang pemrograman.',
    organizationId: 'org-2',
    organizationName: 'Himpunan Mahasiswa Informatika (HMIF)',
    organizationShort: 'HMIF',
    targetParticipants: 40,
    eventMode: 'OFFLINE',
    eventDateLabel: 'Jum, 18 Des 2026',
    eventTimeLabel: '14.00 – 18.00 WIB',
    venueName: 'Laboratorium Rekayasa Perangkat Lunak',
    venueCode: 'LAB-RPL',
    slotStatus: 'HOLD',
    status: 'REVIEW_DEKANAT',
    phase: 'PROPOSAL',
    versionCount: 1,
    approvalCycle: 1,
    updatedAtLabel: '3 jam lalu',
    waitingLabel: 'Menunggu 1 hari',
    pembinaNote: 'Sangat baik untuk persiapan GEMASTIK 2027.',
    bemNote: 'Lengkap, TTD Pembina dan BEM sudah tersemat.',
    rundown: [
      { time: '14.00 – 15.30', activity: 'Materi Graph & Dynamic Programming', pic: 'Coach CP' },
      { time: '15.30 – 17.30', activity: 'Simulasi Kontes 2 Jam', pic: 'Panitia' },
      { time: '17.30 – 18.00', activity: 'Pembahasan Soal', pic: 'Coach CP' },
    ],
    documents: [
      {
        id: 'doc-501',
        type: 'PROPOSAL',
        version: 1,
        fileName: 'Proposal-CP-Bootcamp-v1-signed-bem.pdf',
        fileSizeLabel: '2,7 MB',
        isSigned: true,
        signedStage: 'Pembina & BEM (2 TTD)',
        sha256: '2c624232cdd221771294dfbb310aca000a0df6ac8b66b696d90ef06fdefb64a3',
        uploadedAt: '8 Des 2026 · 09.15 WIB',
        uploadedBy: 'Davin Gabriel Jonathan',
        notes: 'Siap pengesahan final Dekanat.',
      },
    ],
    signatures: [
      {
        id: '66666666-6666-4666-8666-666666666666',
        stage: 'PEMBINA',
        signerName: 'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
        signerTitle: 'Dosen Pembina Kemahasiswaan SI',
        signedAt: '7 Des 2026 · 10.00 WIB',
        sha256: '11124232cdd221771294dfbb310aca000a0df6ac8b66b696d90ef06fdefb64a3',
        documentVersion: 1,
      },
      {
        id: '77777777-7777-4777-8777-777777777777',
        stage: 'BEM',
        signerName: 'Davin Gabriel Jonathan',
        signerTitle: 'Ketua BEM KM Fasilkom Unsri',
        signedAt: '8 Des 2026 · 09.15 WIB',
        sha256: '2c624232cdd221771294dfbb310aca000a0df6ac8b66b696d90ef06fdefb64a3',
        documentVersion: 1,
      },
    ],
    timeline: [
      {
        id: 'tl-51',
        kind: 'SIGNATURE',
        title: 'Diteruskan BEM ke Dekanat (TTD Pembina & BEM lengkap)',
        actor: 'Davin Gabriel Jonathan',
        role: 'BEM',
        timestamp: '8 Des 2026 · 09.18 WIB',
      },
    ],
  },
  {
    id: 'sub-6',
    code: 'EVT-2026-0009',
    title: 'Kuliah Umum Keamanan Siber & Etika AI',
    description:
      'Kuliah umum terbuka untuk mahasiswa baru mengenai keamanan informasi dan pemanfaatan kecerdasan artifisial secara bertanggung jawab.',
    organizationId: 'org-1',
    organizationName: 'Himpunan Mahasiswa Sistem Informasi (HIMSI)',
    organizationShort: 'HIMSI',
    targetParticipants: 180,
    eventMode: 'OFFLINE',
    eventDateLabel: 'Rab, 25 Nov 2026',
    eventTimeLabel: '09.00 – 12.00 WIB',
    venueName: 'Auditorium Fasilkom Indralaya',
    venueCode: 'AUD-IND',
    slotStatus: 'CONFIRMED',
    status: 'MENUNGGU_VERIFIKASI_LPJ_SPJ',
    phase: 'LPJ',
    versionCount: 1,
    approvalCycle: 1,
    updatedAtLabel: '1 hari lalu',
    lpjDeadlineLabel: 'Rab, 9 Des 2026',
    rundown: [
      { time: '09.00 – 12.00', activity: 'Kuliah Umum & Diskusi Interaktif', pic: 'HIMSI' },
    ],
    documents: [
      {
        id: 'doc-601',
        type: 'LPJ',
        version: 1,
        fileName: 'LPJ-Kuliah-Umum-Cybersecurity-2026.pdf',
        fileSizeLabel: '5,2 MB',
        isSigned: false,
        sha256: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b',
        uploadedAt: '7 Des 2026 · 15.10 WIB',
        uploadedBy: 'Adelia Innaa Pertiwi',
        notes: 'LPJ lengkap dengan dokumentasi kegiatan dan daftar hadir.',
      },
      {
        id: 'doc-602',
        type: 'SPJ',
        version: 1,
        fileName: 'SPJ-Kuliah-Umum-Cybersecurity-2026.pdf',
        fileSizeLabel: '3,4 MB',
        isSigned: false,
        sha256: 'd4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35',
        uploadedAt: '7 Des 2026 · 15.12 WIB',
        uploadedBy: 'Adelia Innaa Pertiwi',
        notes: 'SPJ bukti nota konsumsi dan honorarium narasumber.',
      },
    ],
    signatures: [],
    timeline: [
      {
        id: 'tl-61',
        kind: 'STATUS',
        title: 'LPJ & SPJ dikirim langsung ke Dekanat',
        actor: 'Adelia Innaa Pertiwi',
        role: 'ORMAWA',
        timestamp: '7 Des 2026 · 15.15 WIB',
      },
    ],
  },
  {
    id: 'sub-7',
    code: 'EVT-2026-0005',
    title: 'Pelatihan Git & Kolaborasi Open Source',
    description: 'Workshop dasar version control Git dan pull request untuk mahasiswa angkatan 2026.',
    organizationId: 'org-1',
    organizationName: 'Himpunan Mahasiswa Sistem Informasi (HIMSI)',
    organizationShort: 'HIMSI',
    targetParticipants: 75,
    eventMode: 'ONLINE',
    onlineLink: 'https://meet.google.com/fasilkom-git',
    eventDateLabel: 'Sab, 14 Nov 2026',
    eventTimeLabel: '09.00 – 11.30 WIB',
    venueName: 'Daring (Google Meet)',
    status: 'PELAKSANAAN',
    phase: 'LPJ',
    versionCount: 1,
    approvalCycle: 1,
    updatedAtLabel: '3 hari lalu',
    lpjDeadlineLabel: 'Sab, 28 Nov 2026 (Terlambat)',
    lpjOverdue: true,
    rundown: [{ time: '09.00 – 11.30', activity: 'Workshop Git & GitHub Flow', pic: 'HIMSI' }],
    documents: [],
    signatures: [],
    timeline: [],
  },
  {
    id: 'sub-8',
    code: 'EVT-2026-0018',
    title: 'Fasilkom Hackathon 2027 (Draft)',
    description: 'Draft awal proposal lomba pengembangan aplikasi 24 jam tingkat universitas.',
    organizationId: 'org-1',
    organizationName: 'Himpunan Mahasiswa Sistem Informasi (HIMSI)',
    organizationShort: 'HIMSI',
    targetParticipants: 150,
    eventMode: 'OFFLINE',
    eventDateLabel: 'Sab, 23 Jan 2027',
    eventTimeLabel: '08.00 – 17.00 WIB',
    venueName: 'Auditorium Fasilkom Indralaya',
    venueCode: 'AUD-IND',
    status: 'DRAFT',
    phase: 'PROPOSAL',
    versionCount: 0,
    approvalCycle: 1,
    updatedAtLabel: 'Baru saja',
    rundown: [{ time: '08.00 – 17.00', activity: 'Hackathon Day 1', pic: 'HIMSI' }],
    documents: [],
    signatures: [],
    timeline: [],
  },
];

export const SAMPLE_NOTIFICATIONS = [
  {
    id: 'not-1',
    group: 'Hari ini',
    type: 'APPROVAL' as const,
    title: 'Proposal Disetujui Final: Seminar Nasional RPL 2026',
    message:
      'Dekanat telah membubuhkan tanda tangan final pada EVT-2026-0014. Slot Aula Utama Bukit berstatus CONFIRMED.',
    time: '2 jam lalu',
    isRead: false,
    href: '/pengajuan/sub-1',
  },
  {
    id: 'not-2',
    group: 'Hari ini',
    type: 'REVIEW_REQUEST' as const,
    title: 'Proposal Masuk Tahap Pengesahan: Competitive Programming Bootcamp',
    message:
      'BEM telah meneruskan EVT-2026-0013 dengan TTD Pembina dan BEM lengkap untuk pengesahan final.',
    time: '3 jam lalu',
    isRead: false,
    href: '/telaah/sub-5',
  },
  {
    id: 'not-3',
    group: 'Kemarin',
    type: 'REVISION' as const,
    title: 'Revisi Diminta (BEM): Fasilkom Career & Internship Fair 2027',
    message:
      'Davin Gabriel Jonathan meminta revisi pada EVT-2026-0016. Sisa 11 hari sebelum slot dilepas otomatis.',
    time: '1 hari lalu',
    isRead: false,
    href: '/pengajuan/sub-3',
  },
  {
    id: 'not-4',
    group: 'Kemarin',
    type: 'LPJ_SPJ' as const,
    title: 'LPJ/SPJ Masuk: Kuliah Umum Keamanan Siber & Etika AI',
    message: 'HIMSI telah mengunggah berkas LPJ dan SPJ untuk EVT-2026-0009.',
    time: '1 hari lalu',
    isRead: true,
    href: '/dekanat/lpj/sub-6',
  },
  {
    id: 'not-5',
    group: '3 Hari Lalu',
    type: 'REMINDER' as const,
    title: 'Pengingat Tenggat LPJ/SPJ: Pelatihan Git & Open Source',
    message: 'LPJ/SPJ EVT-2026-0005 melewati tenggat 14 hari pasca-kegiatan. Harap segera diunggah.',
    time: '3 hari lalu',
    isRead: true,
    href: '/pengajuan/sub-7/lpj',
  },
];

export const SAMPLE_ORGANIZATIONS = [
  {
    id: 'org-1',
    name: 'Himpunan Mahasiswa Sistem Informasi (HIMSI)',
    shortName: 'HIMSI',
    email: 'himsi@fasilkom.unsri.ac.id',
    pembina: 'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
    submissionsCount: 6,
    status: 'ACTIVE' as const,
  },
  {
    id: 'org-2',
    name: 'Himpunan Mahasiswa Informatika (HMIF)',
    shortName: 'HMIF',
    email: 'hmif@fasilkom.unsri.ac.id',
    pembina: 'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
    submissionsCount: 4,
    status: 'ACTIVE' as const,
  },
  {
    id: 'org-3',
    name: 'UKM Robotika & IoT Fasilkom',
    shortName: 'ROBOTIKA',
    email: 'robotika@fasilkom.unsri.ac.id',
    pembina: 'Ir. Pembina Organisasi II, M.T.',
    submissionsCount: 2,
    status: 'ACTIVE' as const,
  },
  {
    id: 'org-4',
    name: 'Komunitas Cyber Security Fasilkom (FASSEC)',
    shortName: 'FASSEC',
    email: 'fassec@fasilkom.unsri.ac.id',
    pembina: 'Belum ditugaskan',
    submissionsCount: 0,
    status: 'PENDING' as const,
  },
  {
    id: 'org-5',
    name: 'UKM Fotografi Fasilkom (Arsip)',
    shortName: 'FOTOGRAFI',
    email: 'foto@fasilkom.unsri.ac.id',
    pembina: '—',
    submissionsCount: 0,
    status: 'INACTIVE' as const,
  },
];

export const SAMPLE_ACTIVITY_LOGS = [
  {
    id: 'log-1',
    time: '8 Des 2026 · 14.10 WIB',
    actor: 'Dr. Wakil Dekan III Kemahasiswaan',
    role: 'DEKANAT' as UserRole,
    action: 'SIGNED_FINAL_APPROVED',
    entity: 'signatures',
    code: 'EVT-2026-0014',
    description: 'Menyematkan TTD digital final dan mengonfirmasi slot Aula Utama Bukit.',
    ip: '103.208.137.14',
    hash: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
  },
  {
    id: 'log-2',
    time: '8 Des 2026 · 09.18 WIB',
    actor: 'Davin Gabriel Jonathan',
    role: 'BEM' as UserRole,
    action: 'FORWARDED_TO_DEKANAT',
    entity: 'event_submissions',
    code: 'EVT-2026-0013',
    description: 'Meneruskan Competitive Programming Bootcamp ke tahap Pengesahan Dekanat.',
    ip: '182.1.44.90',
    hash: '2c624232cdd221771294dfbb310aca000a0df6ac8b66b696d90ef06fdefb64a3',
  },
  {
    id: 'log-3',
    time: '7 Des 2026 · 18.15 WIB',
    actor: 'Davin Gabriel Jonathan',
    role: 'BEM' as UserRole,
    action: 'REQUEST_REVISION_BEM',
    entity: 'reviews',
    code: 'EVT-2026-0016',
    description: 'Meminta revisi pada Fasilkom Career Fair (tujuan kembali: tahap BEM).',
    ip: '182.1.44.90',
  },
  {
    id: 'log-4',
    time: '7 Des 2026 · 15.15 WIB',
    actor: 'Adelia Innaa Pertiwi',
    role: 'ORMAWA' as UserRole,
    action: 'LPJ_SUBMITTED',
    entity: 'event_submissions',
    code: 'EVT-2026-0009',
    description: 'Mengirim berkas LPJ dan SPJ Kuliah Umum Keamanan Siber langsung ke Dekanat.',
    ip: '114.122.71.202',
  },
];

export const SAMPLE_MONTHLY_CHART = [
  { month: 'Jul', total: 4, approved: 4 },
  { month: 'Agu', total: 7, approved: 6 },
  { month: 'Sep', total: 11, approved: 9 },
  { month: 'Okt', total: 9, approved: 8 },
  { month: 'Nov', total: 14, approved: 11 },
  { month: 'Des', total: 12, approved: 7 },
];

export const SAMPLE_STATUS_PIE = [
  { name: 'Disetujui / Arsip', value: 24, color: '#16A34A' },
  { name: 'Ditelaah', value: 11, color: '#0284C7' },
  { name: 'Revisi', value: 6, color: '#D97706' },
  { name: 'Verifikasi LPJ', value: 4, color: '#6D28D9' },
  { name: 'Dibatalkan', value: 2, color: '#DC2626' },
];

export const SAMPLE_VENUE_USAGE = [
  { name: 'Aula Bukit', count: 14 },
  { name: 'Aud. Indralaya', count: 11 },
  { name: 'R. Seminar Lt.2', count: 8 },
  { name: 'Lab RPL', count: 7 },
  { name: 'Lap. Fasilkom', count: 4 },
];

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

export const PUBLIC_CAMPUS_EVENTS: PublicCampusEvent[] = [
  {
    id: 'pub-1',
    code: 'EVT-2026-0011',
    title: 'Workshop Cloud Native & Docker Fundamental',
    summary:
      'Praktik langsung containerization aplikasi web, Docker Compose, dan deployment modern untuk mahasiswa Fasilkom.',
    category: 'Workshop',
    organizationShort: 'HMIF',
    organizationName: 'Himpunan Mahasiswa Informatika (HMIF)',
    publishStatus: 'PUBLISHED',
    publishedAt: '3 Des 2026',
    posterUrl: '/posters/docker-workshop.jpg',
    phase: 'ONGOING',
    dayNumber: '08',
    monthShort: 'DES',
    year: '2026',
    dateLabel: 'Selasa, 8 Des 2026',
    timeLabel: '09.00 – 15.00 WIB',
    venueName: 'Laboratorium Rekayasa Perangkat Lunak',
    campusArea: 'Indralaya',
    mode: 'OFFLINE',
    participants: 45,
    rundown: [
      { time: '09.00 – 10.30', activity: 'Pengenalan Container & Arsitektur Docker', pic: 'Pemateri HMIF' },
      { time: '10.30 – 12.00', activity: 'Hands-on Dockerfile & Multi-stage Build', pic: 'Asisten Lab' },
      { time: '13.00 – 15.00', activity: 'Deploy Stack dengan Docker Compose', pic: 'Divisi Akademik' },
    ],
  },
  {
    id: 'pub-2',
    code: 'EVT-2026-0012',
    title: 'Pameran Karya Mahasiswa & Bazar Teknologi Fasilkom',
    summary:
      'Showcase proyek perangkat lunak, prototipe IoT, dan stan kewirausahaan mahasiswa lintas program studi.',
    category: 'Pameran',
    organizationShort: 'BEM',
    organizationName: 'BEM KM Fakultas Ilmu Komputer Unsri',
    publishStatus: 'PUBLISHED',
    publishedAt: '2 Des 2026',
    posterUrl: '/posters/bazar-teknologi.jpg',
    phase: 'ONGOING',
    dayNumber: '08',
    monthShort: 'DES',
    year: '2026',
    dateLabel: 'Selasa, 8 Des 2026',
    timeLabel: '08.30 – 16.30 WIB',
    venueName: 'Halaman & Area Terbuka Fasilkom',
    campusArea: 'Bukit',
    mode: 'OFFLINE',
    participants: 320,
    rundown: [
      { time: '08.30 – 09.30', activity: 'Pembukaan Pameran & Kunjungan Dekanat', pic: 'BEM Fasilkom' },
      { time: '09.30 – 15.30', activity: 'Demo Karya & Penilaian Juri', pic: 'Divisi Acara' },
      { time: '15.30 – 16.30', activity: 'Pengumuman Karya Terbaik & Penutupan', pic: 'MC' },
    ],
  },
  {
    id: 'pub-3',
    code: 'EVT-2026-0014',
    title: 'Seminar Nasional Rekayasa Perangkat Lunak 2026',
    summary:
      'Diskusi panel bersama praktisi industri membahas arsitektur sistem skala besar, AI engineering, dan karier rekayasa perangkat lunak.',
    category: 'Seminar',
    organizationShort: 'HIMSI',
    organizationName: 'Himpunan Mahasiswa Sistem Informasi (HIMSI)',
    publishStatus: 'PUBLISHED',
    publishedAt: '8 Des 2026',
    posterUrl: '/posters/semnas-rpl.jpg',
    phase: 'UPCOMING',
    dayNumber: '18',
    monthShort: 'DES',
    year: '2026',
    dateLabel: 'Jumat, 18 Des 2026',
    timeLabel: '08.00 – 12.00 WIB',
    venueName: 'Aula Utama Fasilkom Bukit',
    campusArea: 'Bukit',
    mode: 'HYBRID',
    participants: 220,
    rundown: [
      { time: '08.00 – 08.30', activity: 'Registrasi Peserta & Pembukaan', pic: 'Divisi Acara' },
      { time: '08.30 – 09.00', activity: 'Sambutan Dekan & Ketua HIMSI', pic: 'Protokoler' },
      { time: '09.00 – 11.15', activity: 'Sesi Materi Utama & Diskusi Panel', pic: 'Moderator' },
      { time: '11.15 – 12.00', activity: 'Tanya Jawab & Penutupan', pic: 'Divisi Acara' },
    ],
  },
  {
    id: 'pub-4',
    code: 'EVT-2026-0013',
    title: 'Competitive Programming Bootcamp',
    summary:
      'Latihan intensif algoritma graf, dynamic programming, dan simulasi kontes persiapan GEMASTIK 2027.',
    category: 'Pelatihan',
    organizationShort: 'HMIF',
    organizationName: 'Himpunan Mahasiswa Informatika (HMIF)',
    publishStatus: 'PUBLISHED',
    publishedAt: '7 Des 2026',
    posterUrl: '/posters/cp-bootcamp.jpg',
    phase: 'UPCOMING',
    dayNumber: '18',
    monthShort: 'DES',
    year: '2026',
    dateLabel: 'Jumat, 18 Des 2026',
    timeLabel: '14.00 – 18.00 WIB',
    venueName: 'Laboratorium Rekayasa Perangkat Lunak',
    campusArea: 'Indralaya',
    mode: 'OFFLINE',
    participants: 40,
    rundown: [
      { time: '14.00 – 15.30', activity: 'Bedah Materi Graph & DP', pic: 'Coach CP' },
      { time: '15.30 – 17.30', activity: 'Simulasi Kontes 2 Jam', pic: 'Panitia' },
      { time: '17.30 – 18.00', activity: 'Pembahasan Editorial Soal', pic: 'Coach CP' },
    ],
  },
  {
    id: 'pub-5',
    code: 'EVT-2026-0017',
    title: 'Pelatihan Dasar Robotika & Mikrokontroler ESP32',
    summary:
      'Pelatihan perakitan sensor ultrasonik dan kontrol perangkat IoT berbasis ESP32 bagi anggota baru UKM.',
    category: 'Pelatihan',
    organizationShort: 'ROBOTIKA',
    organizationName: 'UKM Robotika & IoT Fasilkom',
    publishStatus: 'PUBLISHED',
    publishedAt: '6 Des 2026',
    posterUrl: '/posters/robotika-esp32.jpg',
    phase: 'UPCOMING',
    dayNumber: '20',
    monthShort: 'DES',
    year: '2026',
    dateLabel: 'Minggu, 20 Des 2026',
    timeLabel: '10.00 – 13.00 WIB',
    venueName: 'Ruang Seminar Lantai 2',
    campusArea: 'Bukit',
    mode: 'OFFLINE',
    participants: 60,
    rundown: [
      { time: '10.00 – 10.30', activity: 'Pengenalan Komponen ESP32', pic: 'Mentor IoT' },
      { time: '10.30 – 12.30', activity: 'Perakitan Sensor & Coding', pic: 'Asisten Lab' },
      { time: '12.30 – 13.00', activity: 'Uji Coba Rangkaian', pic: 'Ketua UKM' },
    ],
  },
  {
    id: 'pub-6',
    code: 'EVT-2026-0016',
    title: 'Fasilkom Career & Internship Fair 2027',
    summary:
      'Pameran karier, bedah CV, dan sosialisasi program magang bersama perusahaan teknologi mitra.',
    category: 'Expo',
    organizationShort: 'HIMSI',
    organizationName: 'Himpunan Mahasiswa Sistem Informasi (HIMSI)',
    publishStatus: 'PUBLISHED',
    publishedAt: '8 Des 2026',
    posterUrl: '/posters/career-fair.jpg',
    phase: 'UPCOMING',
    dayNumber: '16',
    monthShort: 'JAN',
    year: '2027',
    dateLabel: 'Sabtu, 16 Jan 2027',
    timeLabel: '08.30 – 16.00 WIB',
    venueName: 'Halaman & Area Terbuka Fasilkom',
    campusArea: 'Bukit',
    mode: 'OFFLINE',
    participants: 350,
    rundown: [
      { time: '08.30 – 09.30', activity: 'Pembukaan & Keynote Industri', pic: 'Divisi Acara' },
      { time: '09.30 – 15.00', activity: 'Kunjungan Booth & CV Review', pic: 'Divisi Humas' },
      { time: '15.00 – 16.00', activity: 'Penutupan', pic: 'Divisi Acara' },
    ],
  },
  {
    id: 'pub-7',
    code: 'EVT-2026-0009',
    title: 'Kuliah Umum Keamanan Siber & Etika AI',
    summary:
      'Kuliah umum mengenai perlindungan data, kesadaran keamanan informasi, dan pemanfaatan AI secara etis di lingkungan akademik.',
    category: 'Kuliah Umum',
    organizationShort: 'HIMSI',
    organizationName: 'Himpunan Mahasiswa Sistem Informasi (HIMSI)',
    publishStatus: 'PUBLISHED',
    publishedAt: '18 Nov 2026',
    posterUrl: '/posters/semnas-rpl.jpg',
    phase: 'PAST',
    dayNumber: '25',
    monthShort: 'NOV',
    year: '2026',
    dateLabel: 'Rabu, 25 Nov 2026',
    timeLabel: '09.00 – 12.00 WIB',
    venueName: 'Auditorium Fasilkom Indralaya',
    campusArea: 'Indralaya',
    mode: 'OFFLINE',
    participants: 180,
    rundown: [
      { time: '09.00 – 11.30', activity: 'Pemaparan Narasumber & Studi Kasus', pic: 'HIMSI' },
      { time: '11.30 – 12.00', activity: 'Diskusi & Penyerahan Sertifikat', pic: 'Divisi Acara' },
    ],
  },
  {
    id: 'pub-8',
    code: 'EVT-2026-0005',
    title: 'Pelatihan Git & Kolaborasi Open Source',
    summary:
      'Workshop dasar version control Git, branching workflow, dan pull request untuk mahasiswa angkatan 2026.',
    category: 'Workshop',
    organizationShort: 'HIMSI',
    organizationName: 'Himpunan Mahasiswa Sistem Informasi (HIMSI)',
    publishStatus: 'PUBLISHED',
    publishedAt: '8 Nov 2026',
    posterUrl: '/posters/docker-workshop.jpg',
    phase: 'PAST',
    dayNumber: '14',
    monthShort: 'NOV',
    year: '2026',
    dateLabel: 'Sabtu, 14 Nov 2026',
    timeLabel: '09.00 – 11.30 WIB',
    venueName: 'Daring (Google Meet)',
    campusArea: 'Daring',
    mode: 'ONLINE',
    participants: 75,
    rundown: [{ time: '09.00 – 11.30', activity: 'Praktik Git & GitHub Flow', pic: 'HIMSI' }],
  },
  {
    id: 'pub-9',
    code: 'EVT-2026-0002',
    title: 'Pengenalan ORMAWA & UKM Fasilkom 2026',
    summary:
      'Rangkaian pengenalan seluruh himpunan mahasiswa, UKM, dan komunitas minat bakat bagi mahasiswa baru Fasilkom Unsri.',
    category: 'Kemahasiswaan',
    organizationShort: 'BEM',
    organizationName: 'BEM KM Fakultas Ilmu Komputer Unsri',
    publishStatus: 'PUBLISHED',
    publishedAt: '5 Sep 2026',
    posterUrl: '/posters/bazar-teknologi.jpg',
    phase: 'PAST',
    dayNumber: '12',
    monthShort: 'SEP',
    year: '2026',
    dateLabel: 'Sabtu, 12 Sep 2026',
    timeLabel: '08.00 – 15.00 WIB',
    venueName: 'Auditorium Fasilkom Indralaya',
    campusArea: 'Indralaya',
    mode: 'OFFLINE',
    participants: 420,
    rundown: [
      { time: '08.00 – 11.30', activity: 'Presentasi Profil ORMAWA & UKM', pic: 'BEM' },
      { time: '13.00 – 15.00', activity: 'Open Recruitment & Kunjungan Stand', pic: 'Seluruh ORMAWA' },
    ],
  },
];
