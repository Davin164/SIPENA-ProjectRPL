import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';

const prisma = new PrismaClient();

const INITIAL_PASSWORD = process.env.SEED_INITIAL_PASSWORD ?? '';

// Deterministic UUIDs so re-running seed is 100% idempotent
const IDS = {
  users: {
    dekanat: 'a1000000-0000-4000-8000-000000000001',
    pembina: 'a1000000-0000-4000-8000-000000000002',
    bem: 'a1000000-0000-4000-8000-000000000003',
    himsiKetua: 'a1000000-0000-4000-8000-000000000004',
    himsiSekre: 'a1000000-0000-4000-8000-000000000005',
    himsiBendahara: 'a1000000-0000-4000-8000-000000000006',
    hmifKetua: 'a1000000-0000-4000-8000-000000000007',
    robotikaKetua: 'a1000000-0000-4000-8000-000000000008',
  },
  signatures: {
    semnasPembina: '11111111-1111-4111-8111-111111111111',
    semnasBem: '22222222-2222-4222-8222-222222222222',
    semnasDekanat: '33333333-3333-4333-8333-333333333333',
    designPembina: '44444444-4444-4444-8444-444444444444',
    careerPembina: '55555555-5555-4555-8555-555555555555',
    cpPembina: '66666666-6666-4666-8666-666666666666',
    cpBem: '77777777-7777-4777-8777-777777777777',
  },
};

const SEED_USERS = [
  {
    id: IDS.users.dekanat,
    email: 'dekanat@fasilkom.unsri.ac.id',
    name: 'Dr. Wakil Dekan III Kemahasiswaan',
    role: 'DEKANAT' as const,
    orgShort: null,
    positionTitle: 'Wakil Dekan III Bidang Kemahasiswaan',
    phone: '0711-379249',
    signerCode: 'NIP 197804122005011002',
    hasSignatureSpecimen: true,
  },
  {
    id: IDS.users.pembina,
    email: 'pembina1@fasilkom.unsri.ac.id',
    name: 'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
    role: 'PEMBINA' as const,
    orgShort: null,
    positionTitle: 'Dosen Pembina Kemahasiswaan SI',
    phone: '0813-7788-9900',
    signerCode: 'NIP 198905142018031001',
    hasSignatureSpecimen: true,
  },
  {
    id: IDS.users.bem,
    email: 'bem@fasilkom.unsri.ac.id',
    name: 'Davin Gabriel Jonathan',
    role: 'BEM' as const,
    orgShort: null,
    positionTitle: 'Ketua Departemen Kemahasiswaan BEM',
    phone: '0822-9910-4411',
    signerCode: 'NIM 09031282530060',
    hasSignatureSpecimen: true,
  },
  {
    id: IDS.users.himsiKetua,
    email: 'himsi@fasilkom.unsri.ac.id',
    name: 'Adelia Innaa Pertiwi',
    role: 'ORMAWA' as const,
    orgShort: 'HIMSI',
    positionTitle: 'Ketua Umum HIMSI (2026/2027)',
    phone: '0812-7410-8821',
    signerCode: 'NIM 09031282530056',
    hasSignatureSpecimen: false,
  },
  {
    id: IDS.users.himsiSekre,
    email: 'sekretaris.himsi@fasilkom.unsri.ac.id',
    name: 'Allysa Aqilah Putri',
    role: 'ORMAWA' as const,
    orgShort: 'HIMSI',
    positionTitle: 'Sekretaris Umum HIMSI (2026/2027)',
    phone: '0812-7890-2211',
    signerCode: 'NIM 09031282530111',
    hasSignatureSpecimen: false,
  },
  {
    id: IDS.users.himsiBendahara,
    email: 'bendahara.himsi@fasilkom.unsri.ac.id',
    name: 'Elda Mutiara',
    role: 'ORMAWA' as const,
    orgShort: 'HIMSI',
    positionTitle: 'Bendahara Umum HIMSI (2026/2027)',
    phone: '0813-6620-9044',
    signerCode: 'NIM 09031182530024',
    hasSignatureSpecimen: false,
  },
  {
    id: IDS.users.hmifKetua,
    email: 'hmif@fasilkom.unsri.ac.id',
    name: 'Muhammad Ihsan Hanif',
    role: 'ORMAWA' as const,
    orgShort: 'HMIF',
    positionTitle: 'Ketua Umum HMIF (2026/2027)',
    phone: '0821-7710-3321',
    signerCode: 'NIM 09031182530008',
    hasSignatureSpecimen: false,
  },
  {
    id: IDS.users.robotikaKetua,
    email: 'robotika@fasilkom.unsri.ac.id',
    name: 'Pengurus UKM Robotika',
    role: 'ORMAWA' as const,
    orgShort: 'ROBOTIKA',
    positionTitle: 'Ketua UKM Robotika & IoT (2026/2027)',
    phone: '0819-3310-5501',
    signerCode: 'ID ORMAWA-ROBOTIKA-2026',
    hasSignatureSpecimen: false,
  },
];

async function ensureSupabaseAuthUsers(): Promise<Map<string, string>> {
  const emailToAuthId = new Map<string, string>();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    console.warn(
      '⚠️  NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not set — seeding Postgres users with deterministic UUIDs only (skipping Supabase Auth sync).',
    );
    for (const u of SEED_USERS) emailToAuthId.set(u.email, u.id);
    return emailToAuthId;
  }

  if (!INITIAL_PASSWORD || INITIAL_PASSWORD.length < 12) {
    throw new Error(
      'SEED_INITIAL_PASSWORD env var (min. 12 characters) is required in .env.local before seeding Supabase Auth.',
    );
  }

  const supabaseAdmin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const existingList = await supabaseAdmin.auth.admin.listUsers({ perPage: 200 });
  const existingByEmail = new Map(
    (existingList.data?.users ?? []).map((u) => [u.email?.toLowerCase() ?? '', u.id]),
  );

  for (const u of SEED_USERS) {
    const existingId = existingByEmail.get(u.email.toLowerCase());
    if (existingId) {
      await supabaseAdmin.auth.admin.updateUserById(existingId, {
        app_metadata: { role: u.role },
        email_confirm: true,
      });
      emailToAuthId.set(u.email, existingId);
      console.log(`  ✓ Auth user exists: ${u.email} (${existingId})`);
    } else {
      const { data, error } = await supabaseAdmin.auth.admin.createUser({
        id: u.id,
        email: u.email,
        password: INITIAL_PASSWORD,
        email_confirm: true,
        app_metadata: { role: u.role },
        user_metadata: { name: u.name },
      });
      if (error || !data.user) {
        throw new Error(`Failed creating Supabase Auth user ${u.email}: ${error?.message}`);
      }
      emailToAuthId.set(u.email, data.user.id);
      console.log(`  + Auth user created: ${u.email} (${data.user.id})`);
    }
  }

  return emailToAuthId;
}

async function main() {
  console.log('🚀 Seeding SiPENA Fasilkom Unsri database...');

  const authMap = await ensureSupabaseAuthUsers();
  const uid = (email: string) => authMap.get(email)!;

  // 1. System Settings
  await prisma.systemSetting.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      universityName: 'Universitas Sriwijaya',
      facultyName: 'Fakultas Ilmu Komputer',
      verifyBaseUrl: 'https://sipena-project-rpl.vercel.app/verify',
      revisionDeadlineDays: 14,
      lpjDeadlineDays: 14,
      maxPdfSizeMb: 10,
      autoReleaseHold: true,
      emailNotifications: true,
      publicAgendaEnabled: true,
    },
  });

  // 2. Academic Period
  const activePeriod = await prisma.academicPeriod.upsert({
    where: { name: 'TA 2026/2027 — Semester Ganjil' },
    update: { isActive: true },
    create: {
      name: 'TA 2026/2027 — Semester Ganjil',
      startDate: new Date('2026-08-01T00:00:00+07:00'),
      endDate: new Date('2027-01-31T23:59:59+07:00'),
      revisionDeadlineDays: 14,
      lpjDeadlineDays: 14,
      isActive: true,
    },
  });

  // 3. Venues
  const venueDefs = [
    {
      code: 'AULA-BUKIT',
      name: 'Aula Utama Fasilkom Bukit',
      building: 'Gedung Diklat Fasilkom · Kampus Bukit',
      campusArea: 'Bukit' as const,
      capacity: 250,
    },
    {
      code: 'AUD-INDRALAYA',
      name: 'Auditorium Fasilkom Indralaya',
      building: 'Gedung Utama Lt. 3 · Kampus Indralaya',
      campusArea: 'Indralaya' as const,
      capacity: 400,
    },
    {
      code: 'R-SEM-2',
      name: 'Ruang Seminar Lantai 2',
      building: 'Gedung Kuliah · Kampus Bukit',
      campusArea: 'Bukit' as const,
      capacity: 80,
    },
    {
      code: 'LAB-RPL',
      name: 'Laboratorium Rekayasa Perangkat Lunak',
      building: 'Gedung Lab Komputer · Kampus Indralaya',
      campusArea: 'Indralaya' as const,
      capacity: 50,
    },
    {
      code: 'LAP-FASILKOM',
      name: 'Halaman & Area Terbuka Fasilkom',
      building: 'Area Terbuka · Kampus Bukit',
      campusArea: 'Bukit' as const,
      capacity: 500,
    },
  ];

  const venueByCode = new Map<string, string>();
  for (const v of venueDefs) {
    const row = await prisma.venue.upsert({
      where: { code: v.code },
      update: { name: v.name, building: v.building, campusArea: v.campusArea, capacity: v.capacity },
      create: v,
    });
    venueByCode.set(v.code, row.id);
  }

  // 4. Upsert non-ORMAWA staff users first (so Pembina can be linked to Organizations)
  for (const u of SEED_USERS.filter((x) => !x.orgShort)) {
    const userId = uid(u.email);
    await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        role: u.role,
        positionTitle: u.positionTitle,
        phone: u.phone,
        signerCode: u.signerCode,
        hasSignatureSpecimen: u.hasSignatureSpecimen,
        isActive: true,
      },
      create: {
        id: userId,
        email: u.email,
        name: u.name,
        role: u.role,
        positionTitle: u.positionTitle,
        phone: u.phone,
        signerCode: u.signerCode,
        hasSignatureSpecimen: u.hasSignatureSpecimen,
        isActive: true,
      },
    });
  }

  const pembinaId = uid('pembina1@fasilkom.unsri.ac.id');
  const bemId = uid('bem@fasilkom.unsri.ac.id');
  const dekanatId = uid('dekanat@fasilkom.unsri.ac.id');

  // 5. Organizations
  const orgDefs = [
    {
      shortName: 'HIMSI',
      name: 'Himpunan Mahasiswa Sistem Informasi (HIMSI)',
      email: 'himsi@fasilkom.unsri.ac.id',
      status: 'ACTIVE' as const,
      pembinaId,
    },
    {
      shortName: 'HMIF',
      name: 'Himpunan Mahasiswa Informatika (HMIF)',
      email: 'hmif@fasilkom.unsri.ac.id',
      status: 'ACTIVE' as const,
      pembinaId,
    },
    {
      shortName: 'ROBOTIKA',
      name: 'UKM Robotika & IoT Fasilkom',
      email: 'robotika@fasilkom.unsri.ac.id',
      status: 'ACTIVE' as const,
      pembinaId,
    },
    {
      shortName: 'BEM',
      name: 'BEM KM Fakultas Ilmu Komputer Unsri',
      email: 'bem.org@fasilkom.unsri.ac.id',
      status: 'ACTIVE' as const,
      pembinaId,
    },
    {
      shortName: 'FASSEC',
      name: 'Komunitas Cyber Security Fasilkom (FASSEC)',
      email: 'fassec@fasilkom.unsri.ac.id',
      status: 'INACTIVE' as const,
      pembinaId: null,
    },
  ];

  const orgByShort = new Map<string, string>();
  for (const o of orgDefs) {
    const row = await prisma.organization.upsert({
      where: { shortName: o.shortName },
      update: { name: o.name, status: o.status, pembinaId: o.pembinaId },
      create: o,
    });
    orgByShort.set(o.shortName, row.id);
  }

  // 6. Upsert ORMAWA member users
  for (const u of SEED_USERS.filter((x) => Boolean(x.orgShort))) {
    const userId = uid(u.email);
    const organizationId = orgByShort.get(u.orgShort!)!;
    await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        role: u.role,
        organizationId,
        positionTitle: u.positionTitle,
        phone: u.phone,
        signerCode: u.signerCode,
        isActive: true,
      },
      create: {
        id: userId,
        email: u.email,
        name: u.name,
        role: u.role,
        organizationId,
        positionTitle: u.positionTitle,
        phone: u.phone,
        signerCode: u.signerCode,
        isActive: true,
      },
    });
  }

  const himsiUserId = uid('himsi@fasilkom.unsri.ac.id');
  const hmifUserId = uid('hmif@fasilkom.unsri.ac.id');
  const robotikaUserId = uid('robotika@fasilkom.unsri.ac.id');

  // 7. Seed Event Submissions (Published + Active Review/Revision/LPJ)
  const submissions = [
    {
      code: 'EVT-2026-0014',
      title: 'Seminar Nasional Rekayasa Perangkat Lunak 2026',
      description:
        'Diskusi panel bersama praktisi industri membahas arsitektur sistem skala besar, AI engineering, dan karier rekayasa perangkat lunak.',
      category: 'Seminar',
      eventMode: 'HYBRID' as const,
      onlineLink: 'https://meet.unsri.ac.id/semnas-rpl-2026',
      targetParticipants: 220,
      orgShort: 'HIMSI',
      submittedById: himsiUserId,
      venueCode: 'AULA-BUKIT',
      startAt: new Date('2026-12-18T08:00:00+07:00'),
      endAt: new Date('2026-12-18T12:00:00+07:00'),
      posterUrl: '/posters/semnas-rpl.jpg',
      publishStatus: 'PUBLISHED' as const,
      publishedAt: new Date('2026-12-08T14:10:00+07:00'),
      status: 'DISETUJUI' as const,
      phase: 'PROPOSAL' as const,
      versionCount: 2,
      slotType: 'CONFIRMED' as const,
      lpjDeadlineAt: new Date('2027-01-01T23:59:00+07:00'),
      rundown: [
        { time: '08.00 – 08.30', activity: 'Registrasi Peserta & Pembukaan', pic: 'Divisi Acara' },
        { time: '08.30 – 09.00', activity: 'Sambutan Dekan & Ketua HIMSI', pic: 'Protokoler' },
        { time: '09.00 – 11.15', activity: 'Sesi Materi Utama & Diskusi Panel', pic: 'Moderator' },
        { time: '11.15 – 12.00', activity: 'Tanya Jawab & Penutupan', pic: 'Divisi Acara' },
      ],
    },
    {
      code: 'EVT-2026-0011',
      title: 'Workshop Cloud Native & Docker Fundamental',
      description:
        'Praktik langsung containerization aplikasi web, Docker Compose, dan deployment modern untuk mahasiswa Fasilkom.',
      category: 'Workshop',
      eventMode: 'OFFLINE' as const,
      targetParticipants: 45,
      orgShort: 'HMIF',
      submittedById: hmifUserId,
      venueCode: 'LAB-RPL',
      startAt: new Date('2026-12-09T09:00:00+07:00'),
      endAt: new Date('2026-12-09T15:00:00+07:00'),
      posterUrl: '/posters/docker-workshop.jpg',
      publishStatus: 'PUBLISHED' as const,
      publishedAt: new Date('2026-12-03T11:00:00+07:00'),
      status: 'PELAKSANAAN' as const,
      phase: 'PROPOSAL' as const,
      versionCount: 1,
      slotType: 'CONFIRMED' as const,
      rundown: [
        { time: '09.00 – 10.30', activity: 'Pengenalan Container & Arsitektur Docker', pic: 'Pemateri HMIF' },
        { time: '10.30 – 12.00', activity: 'Hands-on Dockerfile & Multi-stage Build', pic: 'Asisten Lab' },
        { time: '13.00 – 15.00', activity: 'Deploy Stack dengan Docker Compose', pic: 'Divisi Akademik' },
      ],
    },
    {
      code: 'EVT-2026-0012',
      title: 'Pameran Karya Mahasiswa & Bazar Teknologi Fasilkom',
      description:
        'Showcase proyek perangkat lunak, prototipe IoT, dan stan kewirausahaan mahasiswa lintas program studi.',
      category: 'Pameran',
      eventMode: 'OFFLINE' as const,
      targetParticipants: 320,
      orgShort: 'BEM',
      submittedById: bemId,
      venueCode: 'LAP-FASILKOM',
      startAt: new Date('2026-12-09T08:30:00+07:00'),
      endAt: new Date('2026-12-09T16:30:00+07:00'),
      posterUrl: '/posters/bazar-teknologi.jpg',
      publishStatus: 'PUBLISHED' as const,
      publishedAt: new Date('2026-12-02T10:00:00+07:00'),
      status: 'PELAKSANAAN' as const,
      phase: 'PROPOSAL' as const,
      versionCount: 1,
      slotType: 'CONFIRMED' as const,
      rundown: [
        { time: '08.30 – 09.30', activity: 'Pembukaan Pameran & Kunjungan Dekanat', pic: 'BEM Fasilkom' },
        { time: '09.30 – 15.30', activity: 'Demo Karya & Penilaian Juri', pic: 'Divisi Acara' },
        { time: '15.30 – 16.30', activity: 'Pengumuman Karya Terbaik & Penutupan', pic: 'MC' },
      ],
    },
    {
      code: 'EVT-2026-0013',
      title: 'Competitive Programming Bootcamp',
      description:
        'Latihan intensif algoritma graf, dynamic programming, dan simulasi kontes persiapan GEMASTIK 2027.',
      category: 'Pelatihan',
      eventMode: 'OFFLINE' as const,
      targetParticipants: 40,
      orgShort: 'HMIF',
      submittedById: hmifUserId,
      venueCode: 'LAB-RPL',
      startAt: new Date('2026-12-18T14:00:00+07:00'),
      endAt: new Date('2026-12-18T18:00:00+07:00'),
      posterUrl: '/posters/cp-bootcamp.jpg',
      publishStatus: 'UNPUBLISHED' as const,
      publishedAt: null,
      status: 'REVIEW_DEKANAT' as const,
      phase: 'PROPOSAL' as const,
      versionCount: 1,
      slotType: 'HOLD' as const,
      rundown: [
        { time: '14.00 – 15.30', activity: 'Bedah Materi Graph & DP', pic: 'Coach CP' },
        { time: '15.30 – 17.30', activity: 'Simulasi Kontes 2 Jam', pic: 'Panitia' },
        { time: '17.30 – 18.00', activity: 'Pembahasan Editorial Soal', pic: 'Coach CP' },
      ],
    },
    {
      code: 'EVT-2026-0015',
      title: 'Workshop UI/UX Design Sprint Fasilkom',
      description:
        'Pelatihan praktik perancangan antarmuka web dan mobile menggunakan Figma selama satu hari bersama praktisi desain produk.',
      category: 'Workshop',
      eventMode: 'OFFLINE' as const,
      targetParticipants: 120,
      orgShort: 'HMIF',
      submittedById: hmifUserId,
      venueCode: 'AULA-BUKIT',
      startAt: new Date('2026-12-18T13:00:00+07:00'),
      endAt: new Date('2026-12-18T16:00:00+07:00'),
      posterUrl: '/posters/docker-workshop.jpg',
      publishStatus: 'UNPUBLISHED' as const,
      publishedAt: null,
      status: 'REVIEW_BEM' as const,
      phase: 'PROPOSAL' as const,
      versionCount: 1,
      slotType: 'HOLD' as const,
      rundown: [
        { time: '13.00 – 13.30', activity: 'Pembukaan & Pengenalan Design Sprint', pic: 'Ketua Pelaksana' },
        { time: '13.30 – 15.30', activity: 'Hands-on Wireframing & Prototyping', pic: 'Pemateri' },
        { time: '15.30 – 16.00', activity: 'Presentasi Kelompok & Penutupan', pic: 'Divisi Acara' },
      ],
    },
    {
      code: 'EVT-2026-0017',
      title: 'Pelatihan Dasar Robotika & Mikrokontroler ESP32',
      description:
        'Pelatihan perakitan sensor ultrasonik dan kontrol perangkat IoT berbasis ESP32 bagi anggota baru UKM.',
      category: 'Pelatihan',
      eventMode: 'OFFLINE' as const,
      targetParticipants: 60,
      orgShort: 'ROBOTIKA',
      submittedById: robotikaUserId,
      venueCode: 'R-SEM-2',
      startAt: new Date('2026-12-20T10:00:00+07:00'),
      endAt: new Date('2026-12-20T13:00:00+07:00'),
      posterUrl: '/posters/robotika-esp32.jpg',
      publishStatus: 'UNPUBLISHED' as const,
      publishedAt: null,
      status: 'REVIEW_PEMBINA' as const,
      phase: 'PROPOSAL' as const,
      versionCount: 1,
      slotType: 'HOLD' as const,
      rundown: [
        { time: '10.00 – 10.30', activity: 'Pengenalan Komponen ESP32', pic: 'Mentor IoT' },
        { time: '10.30 – 12.30', activity: 'Perakitan Sensor & Coding', pic: 'Asisten Lab' },
        { time: '12.30 – 13.00', activity: 'Uji Coba Rangkaian', pic: 'Ketua UKM' },
      ],
    },
    {
      code: 'EVT-2026-0016',
      title: 'Fasilkom Career & Internship Fair 2027',
      description:
        'Pameran karier, bedah CV, dan rekrutmen magang teknologi bersama perusahaan mitra regional Sumatera Selatan.',
      category: 'Expo',
      eventMode: 'OFFLINE' as const,
      targetParticipants: 350,
      orgShort: 'HIMSI',
      submittedById: himsiUserId,
      venueCode: 'LAP-FASILKOM',
      startAt: new Date('2027-01-16T08:30:00+07:00'),
      endAt: new Date('2027-01-16T16:00:00+07:00'),
      posterUrl: '/posters/career-fair.jpg',
      publishStatus: 'PUBLISHED' as const,
      publishedAt: new Date('2026-12-08T10:00:00+07:00'),
      status: 'REVISI_BEM' as const,
      phase: 'PROPOSAL' as const,
      versionCount: 1,
      slotType: 'HOLD' as const,
      revisionDeadlineAt: new Date('2026-12-21T23:59:00+07:00'),
      rundown: [
        { time: '08.30 – 09.30', activity: 'Pembukaan & Keynote Industri', pic: 'Divisi Acara' },
        { time: '09.30 – 15.00', activity: 'Expo Booth & CV Review', pic: 'Divisi Humas' },
        { time: '15.00 – 16.00', activity: 'Penutupan', pic: 'Divisi Acara' },
      ],
    },
    {
      code: 'EVT-2026-0018',
      title: 'Lomba Robot Line Follower & IoT Showcase 2026',
      description:
        'Kompetisi perakitan robot line follower dan pameran purwarupa IoT terbuka bagi mahasiswa Fasilkom Unsri.',
      category: 'Kompetisi',
      eventMode: 'OFFLINE' as const,
      targetParticipants: 180,
      orgShort: 'ROBOTIKA',
      submittedById: robotikaUserId,
      venueCode: 'AUD-INDRALAYA',
      startAt: new Date('2026-12-22T08:30:00+07:00'),
      endAt: new Date('2026-12-22T15:30:00+07:00'),
      posterUrl: '/posters/robotika-esp32.jpg',
      publishStatus: 'PUBLISHED' as const,
      publishedAt: new Date('2026-12-06T09:00:00+07:00'),
      status: 'DISETUJUI' as const,
      phase: 'PROPOSAL' as const,
      versionCount: 1,
      slotType: 'CONFIRMED' as const,
      rundown: [
        { time: '08.30 – 09.30', activity: 'Technical Meeting & Registrasi Tim', pic: 'Panitia Robotika' },
        { time: '09.30 – 14.00', activity: 'Babak Penyisihan & Final Line Follower', pic: 'Juri' },
        { time: '14.00 – 15.30', activity: 'Penyerahan Juara & Penutupan', pic: 'Ketua UKM' },
      ],
    },
    {
      code: 'EVT-2026-0009',
      title: 'Kuliah Umum Keamanan Siber & Etika AI',
      description:
        'Kuliah umum mengenai perlindungan data, kesadaran keamanan informasi, dan pemanfaatan AI secara etis di lingkungan akademik.',
      category: 'Kuliah Umum',
      eventMode: 'OFFLINE' as const,
      targetParticipants: 180,
      orgShort: 'HIMSI',
      submittedById: himsiUserId,
      venueCode: 'AUD-INDRALAYA',
      startAt: new Date('2026-11-25T09:00:00+07:00'),
      endAt: new Date('2026-11-25T12:00:00+07:00'),
      posterUrl: '/posters/semnas-rpl.jpg',
      publishStatus: 'PUBLISHED' as const,
      publishedAt: new Date('2026-11-18T10:00:00+07:00'),
      status: 'MENUNGGU_VERIFIKASI_LPJ_SPJ' as const,
      phase: 'LPJ_SPJ' as const,
      versionCount: 2,
      slotType: 'CONFIRMED' as const,
      lpjDeadlineAt: new Date('2026-12-09T23:59:00+07:00'),
      rundown: [
        { time: '09.00 – 11.30', activity: 'Pemaparan Narasumber & Studi Kasus', pic: 'HIMSI' },
        { time: '11.30 – 12.00', activity: 'Diskusi & Penyerahan Sertifikat', pic: 'Divisi Acara' },
      ],
    },
    {
      code: 'EVT-2026-0005',
      title: 'Pelatihan Git & Kolaborasi Open Source',
      description:
        'Workshop dasar version control Git, branching workflow, dan pull request untuk mahasiswa angkatan 2026.',
      category: 'Workshop',
      eventMode: 'ONLINE' as const,
      onlineLink: 'https://meet.google.com/sipena-git-2026',
      targetParticipants: 75,
      orgShort: 'HIMSI',
      submittedById: himsiUserId,
      venueCode: null,
      startAt: new Date('2026-11-14T09:00:00+07:00'),
      endAt: new Date('2026-11-14T11:30:00+07:00'),
      posterUrl: '/posters/docker-workshop.jpg',
      publishStatus: 'PUBLISHED' as const,
      publishedAt: new Date('2026-11-08T10:00:00+07:00'),
      status: 'SELESAI_ARSIP' as const,
      phase: 'LPJ_SPJ' as const,
      versionCount: 1,
      slotType: null,
      rundown: [{ time: '09.00 – 11.30', activity: 'Praktik Git & GitHub Flow', pic: 'HIMSI' }],
    },
    {
      code: 'EVT-2026-0002',
      title: 'Pengenalan ORMAWA & UKM Fasilkom 2026',
      description:
        'Rangkaian pengenalan seluruh himpunan mahasiswa, UKM, dan komunitas minat bakat bagi mahasiswa baru Fasilkom Unsri.',
      category: 'Kemahasiswaan',
      eventMode: 'OFFLINE' as const,
      targetParticipants: 420,
      orgShort: 'BEM',
      submittedById: bemId,
      venueCode: 'AUD-INDRALAYA',
      startAt: new Date('2026-09-12T08:00:00+07:00'),
      endAt: new Date('2026-09-12T15:00:00+07:00'),
      posterUrl: '/posters/bazar-teknologi.jpg',
      publishStatus: 'PUBLISHED' as const,
      publishedAt: new Date('2026-09-05T10:00:00+07:00'),
      status: 'SELESAI_ARSIP' as const,
      phase: 'LPJ_SPJ' as const,
      versionCount: 1,
      slotType: 'CONFIRMED' as const,
      rundown: [
        { time: '08.00 – 11.30', activity: 'Presentasi Profil ORMAWA & UKM', pic: 'BEM' },
        { time: '13.00 – 15.00', activity: 'Open Recruitment & Kunjungan Stand', pic: 'Seluruh ORMAWA' },
      ],
    },
  ];

  const subByCode = new Map<string, string>();
  for (const s of submissions) {
    const organizationId = orgByShort.get(s.orgShort)!;
    const venueId = s.venueCode ? venueByCode.get(s.venueCode)! : null;

    const row = await prisma.eventSubmission.upsert({
      where: { code: s.code },
      update: {
        title: s.title,
        description: s.description,
        posterUrl: s.posterUrl,
        publishStatus: s.publishStatus,
        publishedAt: s.publishedAt,
      },
      create: {
        code: s.code,
        title: s.title,
        description: s.description,
        category: s.category,
        eventMode: s.eventMode,
        onlineLink: s.onlineLink ?? null,
        targetParticipants: s.targetParticipants,
        organizationId,
        submittedById: s.submittedById,
        periodId: activePeriod.id,
        venueId,
        startAt: s.startAt,
        endAt: s.endAt,
        rundown: s.rundown,
        posterUrl: s.posterUrl,
        publishStatus: s.publishStatus,
        publishedAt: s.publishedAt,
        status: s.status,
        phase: s.phase,
        versionCount: s.versionCount,
        revisionDeadlineAt: s.revisionDeadlineAt ?? null,
        lpjDeadlineAt: s.lpjDeadlineAt ?? null,
      },
    });
    subByCode.set(s.code, row.id);

    if (venueId && s.slotType) {
      await prisma.venueSlot.upsert({
        where: { submissionId: row.id },
        update: {
          slotType: s.slotType,
          startAt: s.startAt,
          endAt: s.endAt,
          isActive: true,
        },
        create: {
          venueId,
          submissionId: row.id,
          slotType: s.slotType,
          startAt: s.startAt,
          endAt: s.endAt,
          title: `${s.orgShort} — ${s.title}`,
          isActive: true,
          createdById: s.submittedById,
        },
      });
    }
  }

  // 8. Seed Faculty Block Slot (Dekanat Wisuda / Rapat Senat)
  const existingBlock = await prisma.venueSlot.findFirst({
    where: { slotType: 'BLOCK', venueId: venueByCode.get('AUD-INDRALAYA')! },
  });
  if (!existingBlock) {
    await prisma.venueSlot.create({
      data: {
        venueId: venueByCode.get('AUD-INDRALAYA')!,
        slotType: 'BLOCK',
        startAt: new Date('2026-12-19T08:00:00+07:00'),
        endAt: new Date('2026-12-19T14:00:00+07:00'),
        title: 'Yudisium & Rapat Senat Fakultas Ilmu Komputer',
        reason: 'Agenda resmi Dekanat Fasilkom Unsri',
        isActive: true,
        createdById: dekanatId,
      },
    });
  }

  // 9. Seed Documents & Digital Signatures for EVT-2026-0014 (Semnas RPL — 3 full QR Signatures)
  const semnasId = subByCode.get('EVT-2026-0014')!;
  const semnasSha = '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4';

  const existingDocs = await prisma.documentVersion.count({ where: { submissionId: semnasId } });
  if (existingDocs === 0) {
    await prisma.documentVersion.createMany({
      data: [
        {
          submissionId: semnasId,
          type: 'PROPOSAL',
          version: 1,
          fileName: 'Proposal-Semnas-RPL-2026-v1.pdf',
          fileSizeBytes: 2_516_582,
          sha256: '4a7b2c1e9f0d8a6c5b3e2f1a8d7c6b5a4e3f2d1c0b9a8e7f6d5c4b3a2e1f0d9c',
          isSigned: false,
          notes: 'Pengajuan awal proposal Seminar Nasional RPL 2026.',
          uploadedById: himsiUserId,
        },
        {
          submissionId: semnasId,
          type: 'PROPOSAL',
          version: 2,
          fileName: 'Proposal-Semnas-RPL-2026-v2-signed-dekanat.pdf',
          fileSizeBytes: 2_936_012,
          sha256: semnasSha,
          isSigned: true,
          signedStage: 'Dekanat Final (3 TTD QR)',
          notes: 'Versi final setelah revisi jadwal & lengkap dengan 3 Stempel TTD QR.',
          uploadedById: dekanatId,
        },
      ],
    });
  }

  // LPJ/SPJ docs for EVT-2026-0009
  const kuliahUmumId = subByCode.get('EVT-2026-0009')!;
  const existingLpjDocs = await prisma.documentVersion.count({
    where: { submissionId: kuliahUmumId },
  });
  if (existingLpjDocs === 0) {
    await prisma.documentVersion.createMany({
      data: [
        {
          submissionId: kuliahUmumId,
          type: 'LPJ',
          version: 1,
          fileName: 'LPJ-Kuliah-Umum-Keamanan-Siber-2026.pdf',
          fileSizeBytes: 3_420_000,
          sha256: 'a3b4c5d6e7f8091a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a',
          isSigned: false,
          notes: 'Laporan pertanggungjawaban kegiatan & daftar hadir 180 peserta.',
          uploadedById: himsiUserId,
        },
        {
          submissionId: kuliahUmumId,
          type: 'SPJ',
          version: 1,
          fileName: 'SPJ-Keuangan-Kuliah-Umum-2026.pdf',
          fileSizeBytes: 1_950_000,
          sha256: 'b4c5d6e7f8091a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b',
          isSigned: false,
          notes: 'Rekap realisasi anggaran & lampiran kwitansi konsumsi/honor.',
          uploadedById: himsiUserId,
        },
      ],
    });
  }

  // Digital Signatures (exact UUIDs matching public QR examples!)
  const sigDefs = [
    {
      id: IDS.signatures.semnasPembina,
      submissionId: semnasId,
      signerId: pembinaId,
      stage: 'PEMBINA' as const,
      signerName: 'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
      signerTitle: 'Dosen Pembina Kemahasiswaan SI',
      signerCode: 'NIP 198905142018031001',
      documentVersion: 2,
      sha256: semnasSha,
      signedAt: new Date('2026-12-06T15:05:00+07:00'),
    },
    {
      id: IDS.signatures.semnasBem,
      submissionId: semnasId,
      signerId: bemId,
      stage: 'BEM' as const,
      signerName: 'Davin Gabriel Jonathan',
      signerTitle: 'Ketua Departemen Kemahasiswaan BEM',
      signerCode: 'NIM 09031282530060',
      documentVersion: 2,
      sha256: semnasSha,
      signedAt: new Date('2026-12-07T11:20:00+07:00'),
    },
    {
      id: IDS.signatures.semnasDekanat,
      submissionId: semnasId,
      signerId: dekanatId,
      stage: 'DEKANAT_PROPOSAL' as const,
      signerName: 'Dr. Wakil Dekan III Kemahasiswaan',
      signerTitle: 'Wakil Dekan III Bidang Kemahasiswaan',
      signerCode: 'NIP 197804122005011002',
      documentVersion: 2,
      sha256: semnasSha,
      signedAt: new Date('2026-12-08T14:10:00+07:00'),
    },
    {
      id: IDS.signatures.cpPembina,
      submissionId: subByCode.get('EVT-2026-0013')!,
      signerId: pembinaId,
      stage: 'PEMBINA' as const,
      signerName: 'Gabriel Ekoputra Hartono Cahyadi, M.Kom.',
      signerTitle: 'Dosen Pembina Kemahasiswaan SI',
      signerCode: 'NIP 198905142018031001',
      documentVersion: 1,
      sha256: '2c624232cdd221771294dfbb310aca000a0df6ac8b66b696d90ef06fdefb64a3',
      signedAt: new Date('2026-12-07T10:15:00+07:00'),
    },
    {
      id: IDS.signatures.cpBem,
      submissionId: subByCode.get('EVT-2026-0013')!,
      signerId: bemId,
      stage: 'BEM' as const,
      signerName: 'Davin Gabriel Jonathan',
      signerTitle: 'Ketua Departemen Kemahasiswaan BEM',
      signerCode: 'NIM 09031282530060',
      documentVersion: 1,
      sha256: '2c624232cdd221771294dfbb310aca000a0df6ac8b66b696d90ef06fdefb64a3',
      signedAt: new Date('2026-12-08T09:18:00+07:00'),
    },
  ];

  for (const sig of sigDefs) {
    await prisma.digitalSignature.upsert({
      where: { id: sig.id },
      update: {},
      create: sig,
    });
  }

  // 10. Seed Reviews & Revision Note for Career Fair (REVISI_BEM)
  const careerId = subByCode.get('EVT-2026-0016')!;
  const existingReviews = await prisma.review.count({ where: { submissionId: careerId } });
  if (existingReviews === 0) {
    await prisma.review.create({
      data: {
        submissionId: careerId,
        reviewerId: bemId,
        stage: 'BEM',
        decision: 'REVISE',
        returnTo: 'SAME_STAGE',
        notes:
          'Mohon lampirkan surat kesediaan minimal 3 mitra perusahaan di halaman lampiran PDF dan perjelas alur registrasi peserta.',
        approvalCycle: 1,
      },
    });
  }

  // 11. Seed Initial Notifications & Activity Logs
  const existingLogs = await prisma.activityLog.count();
  if (existingLogs === 0) {
    await prisma.activityLog.createMany({
      data: [
        {
          actorId: dekanatId,
          actorName: 'Dr. Wakil Dekan III Kemahasiswaan',
          actorRole: 'DEKANAT',
          action: 'SIGNED_FINAL_APPROVED',
          entity: 'digital_signatures',
          entityCode: 'EVT-2026-0014',
          description: 'Menyematkan Stempel TTD QR Final dan mengonfirmasi slot Aula Utama Bukit.',
          sha256: semnasSha,
        },
        {
          actorId: bemId,
          actorName: 'Davin Gabriel Jonathan',
          actorRole: 'BEM',
          action: 'FORWARDED_TO_DEKANAT',
          entity: 'event_submissions',
          entityCode: 'EVT-2026-0013',
          description: 'Meneruskan Competitive Programming Bootcamp ke tahap Pengesahan Dekanat.',
          sha256: '2c624232cdd221771294dfbb310aca000a0df6ac8b66b696d90ef06fdefb64a3',
        },
        {
          actorId: himsiUserId,
          actorName: 'Adelia Innaa Pertiwi',
          actorRole: 'ORMAWA',
          action: 'LPJ_SUBMITTED',
          entity: 'event_submissions',
          entityCode: 'EVT-2026-0009',
          description: 'Mengirim berkas PDF LPJ & SPJ Kuliah Umum Keamanan Siber ke Dekanat.',
        },
      ],
    });
  }

  const existingNotifs = await prisma.notification.count();
  if (existingNotifs === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: himsiUserId,
          title: 'Proposal Disetujui & Dipublikasikan',
          message: 'Seminar Nasional RPL 2026 telah disahkan Dekanat dan tayang di Agenda Publik.',
          href: `/pengajuan/${semnasId}`,
          kind: 'SUCCESS',
        },
        {
          userId: himsiUserId,
          title: 'Revisi Diminta oleh BEM',
          message: 'Fasilkom Career Fair 2027 memerlukan lampiran surat kesediaan mitra.',
          href: `/pengajuan/${careerId}`,
          kind: 'WARNING',
        },
        {
          userId: pembinaId,
          title: '1 Pengajuan Baru Menunggu Telaah',
          message: 'UKM Robotika mengajukan Pelatihan Dasar Robotika & ESP32.',
          href: `/telaah/${subByCode.get('EVT-2026-0017')!}`,
          kind: 'ACTION',
        },
        {
          userId: bemId,
          title: '1 Pengajuan Menunggu Telaah BEM',
          message: 'Workshop UI/UX Design Sprint Fasilkom sudah ditandatangani Pembina.',
          href: `/telaah/${subByCode.get('EVT-2026-0015')!}`,
          kind: 'ACTION',
        },
        {
          userId: dekanatId,
          title: 'Pengesahan Final Menunggu TTD QR Dekanat',
          message: 'Competitive Programming Bootcamp siap disahkan & dikonfirmasi slotnya.',
          href: `/telaah/${subByCode.get('EVT-2026-0013')!}`,
          kind: 'ACTION',
        },
      ],
    });
  }

  console.log('\n✅ Seed complete!');
  console.log('------------------------------------------------------------');
  console.log('Seeded Accounts (using SEED_INITIAL_PASSWORD from .env.local):');
  console.log('  DEKANAT (Superadmin) : dekanat@fasilkom.unsri.ac.id');
  console.log('  PEMBINA              : pembina1@fasilkom.unsri.ac.id');
  console.log('  BEM                  : bem@fasilkom.unsri.ac.id');
  console.log('  ORMAWA (HIMSI)       : himsi@fasilkom.unsri.ac.id');
  console.log('  ORMAWA (HIMSI Sekre) : sekretaris.himsi@fasilkom.unsri.ac.id');
  console.log('  ORMAWA (HIMSI Bend)  : bendahara.himsi@fasilkom.unsri.ac.id');
  console.log('  ORMAWA (HMIF)        : hmif@fasilkom.unsri.ac.id');
  console.log('  ORMAWA (ROBOTIKA)    : robotika@fasilkom.unsri.ac.id');
  console.log('------------------------------------------------------------');
}

main()
  .catch((err) => {
    console.error('❌ Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
