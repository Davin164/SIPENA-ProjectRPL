'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCheck2,
  FileSearch,
  FileText,
  FolderArchive,
  GraduationCap,
  History,
  Lock,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Stamp,
  Users,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { useRolePreview } from '@/components/providers/role-preview-provider';
import { SlotStatusBadge, StatusBadge } from '@/components/shared/status-badge';
import { StageStepper } from '@/components/shared/stage-stepper';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { SAMPLE_SUBMISSIONS } from '@/lib/sample-data';
import type { UserRole } from '@/lib/status';
import { cn } from '@/lib/utils';

const STATS = [
  { value: '47+', label: 'Event Terkelola TA 2026/2027', sub: 'Seluruh ORMAWA & UKM Fasilkom' },
  { value: '5 Gedung', label: 'Terpantau Anti-Bentrok', sub: 'Kampus Bukit & Indralaya' },
  { value: '3 Tahap', label: 'Pengesahan TTD Digital', sub: 'Pembina → BEM → Dekanat' },
  { value: '0 Bentrok', label: 'Penguncian Slot Otomatis', sub: 'HOLD saat kirim, CONFIRMED saat sah' },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Pilih Slot Gedung & Unggah Proposal',
    desc: 'ORMAWA memilih ruangan dan jam yang tersedia secara real-time lalu mengunggah proposal PDF (maks. 10 MB). Slot langsung dikunci HOLD.',
    icon: CalendarCheck2,
  },
  {
    step: '02',
    title: 'Telaah & TTD Dosen Pembina',
    desc: 'Dosen Pembina meninjau proposal, memberi catatan atau meminta revisi, lalu membubuhkan tanda tangan digital sebelum meneruskan ke BEM.',
    icon: GraduationCap,
  },
  {
    step: '03',
    title: 'Telaah & TTD BEM Fasilkom',
    desc: 'BEM memastikan keselarasan agenda kemahasiswaan, membubuhkan tanda tangan digital tahap kedua, dan meneruskan ke Dekanat.',
    icon: Users,
  },
  {
    step: '04',
    title: 'Pengesahan Final Dekanat',
    desc: 'Dekanat melakukan pengesahan akhir dengan TTD digital dan QR SHA-256. Status slot otomatis berubah menjadi CONFIRMED permanen.',
    icon: Stamp,
  },
  {
    step: '05',
    title: 'Pelaksanaan Kegiatan Kampus',
    desc: 'Kegiatan dipublikasikan di Agenda Kampus Fasilkom dan dokumen bertanda tangan siap diverifikasi publik lewat pindai QR.',
    icon: Sparkles,
  },
  {
    step: '06',
    title: 'Unggah LPJ/SPJ & Pengarsipan',
    desc: 'Pasca-acara, ORMAWA mengunggah LPJ dan SPJ PDF langsung ke Dekanat untuk diverifikasi hingga status Selesai & Diarsipkan.',
    icon: FolderArchive,
  },
];

const FEATURES = [
  {
    title: 'Kunci Slot Gedung Anti-Bentrok',
    desc: 'Mencegah dua organisasi mengajukan tempat dan jam yang sama. Slot berstatus HOLD saat ditelaah, CONFIRMED saat disahkan, dan BLOCK untuk blokir Dekanat.',
    icon: Lock,
    tone: 'bg-blue-50 text-[#1E3A8A]',
  },
  {
    title: 'Alur Berjenjang Transparan',
    desc: 'Pantau posisi berkas setiap saat melalui indikator 7 tahap dari Pengajuan, Dosen Pembina, BEM, Dekanat, hingga Arsip LPJ/SPJ.',
    icon: FileSearch,
    tone: 'bg-sky-50 text-sky-700',
  },
  {
    title: 'TTD Digital & Verifikasi QR',
    desc: 'Setiap pengesahan menghasilkan Lembar Pengesahan Digital dengan QR publik dan sidik jari kriptografi SHA-256 yang dapat dicek siapa saja.',
    icon: QrCode,
    tone: 'bg-emerald-50 text-emerald-700',
  },
  {
    title: 'Revisi Terkendali & Versi PDF',
    desc: 'Catatan revisi wajib diisi oleh penelaah. ORMAWA mengunggah versi PDF baru tanpa menghapus riwayat versi sebelumnya.',
    icon: History,
    tone: 'bg-amber-50 text-amber-700',
  },
  {
    title: 'LPJ & SPJ Terpadu ke Dekanat',
    desc: 'Setelah kegiatan selesai, unggah berkas LPJ dan SPJ dalam format PDF langsung ke antrean verifikasi Dekanat dengan pengingat tenggat.',
    icon: FileText,
    tone: 'bg-violet-50 text-violet-700',
  },
  {
    title: 'Audit Trail Append-Only & Rekap',
    desc: 'Seluruh aktivitas pengajuan, persetujuan, dan tanda tangan tercatat permanen untuk kebutuhan akuntabilitas dan ekspor laporan Dekanat.',
    icon: ShieldCheck,
    tone: 'bg-slate-100 text-slate-800',
  },
];

const ROLE_CARDS: Array<{
  role: UserRole;
  title: string;
  subtitle: string;
  bullets: string[];
  accent: string;
}> = [
  {
    role: 'ORMAWA',
    title: 'Organisasi / UKM',
    subtitle: 'HIMSI, HMIF, UKM & Komunitas',
    bullets: [
      'Cek jadwal gedung & kunci slot anti-bentrok',
      'Ajukan proposal PDF & pantau status real-time',
      'Unggah revisi berversi serta LPJ/SPJ pasca-acara',
    ],
    accent: 'border-t-[#1E3A8A]',
  },
  {
    role: 'PEMBINA',
    title: 'Dosen Pembina',
    subtitle: 'Penelaah Tahap 1 per Organisasi',
    bullets: [
      'Telaah proposal binaan dengan tampilan split-screen',
      'Beri catatan revisi terstruktur atau setujui',
      'Sematkan TTD digital sebelum diteruskan ke BEM',
    ],
    accent: 'border-t-amber-500',
  },
  {
    role: 'BEM',
    title: 'BEM Fasilkom',
    subtitle: 'Penelaah Tahap 2 Tingkat Fakultas',
    bullets: [
      'Review lintas organisasi dengan melihat catatan Pembina',
      'Tentukan tujuan kembali revisi (BEM atau Pembina)',
      'Bubuhkan TTD digital tahap 2 menuju Dekanat',
    ],
    accent: 'border-t-sky-600',
  },
  {
    role: 'DEKANAT',
    title: 'Dekanat Fasilkom',
    subtitle: 'Pengesahan Final, LPJ & Master Data',
    bullets: [
      'Pengesahan akhir TTD + QR & konfirmasi slot gedung',
      'Verifikasi LPJ/SPJ, blokir gedung, dan periode ajuan',
      'Rekap statistik, kelola master data, & audit log',
    ],
    accent: 'border-t-violet-600',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Bagaimana SiPENA mencegah bentrok jadwal gedung antar ORMAWA?',
    a: 'Saat ORMAWA mengirimkan proposal, slot gedung dan jam pilihan langsung dikunci berstatus HOLD. Organisasi lain tidak dapat memilih slot tersebut. Jika disahkan Dekanat, status naik menjadi CONFIRMED; jika dibatalkan atau melewati tenggat revisi, slot dilepas kembali otomatis.',
  },
  {
    q: 'Format dan ukuran berkas apa saja yang diterima SiPENA?',
    a: 'Seluruh dokumen proposal, revisi, LPJ, dan SPJ wajib menggunakan format PDF dengan batas ukuran maksimal 10 MB per berkas. Berkas selain PDF akan ditolak oleh sistem.',
  },
  {
    q: 'Apakah tanda tangan digital harus dilakukan berurutan?',
    a: 'Ya. Penelaah pada setiap tahap wajib menandatangani dokumen secara digital sebelum meneruskan proposal ke tahap berikutnya: Dosen Pembina (Tahap 1) → BEM (Tahap 2) → Dekanat (Pengesahan Final).',
  },
  {
    q: 'Kemana alur pengajuan LPJ dan SPJ setelah kegiatan selesai?',
    a: 'LPJ dan SPJ dapat diunggah setelah kegiatan selesai dan langsung dikirim ke antrean verifikasi Dekanat (tanpa kembali melewati Dosen Pembina maupun BEM) hingga diarsipkan.',
  },
  {
    q: 'Bagaimana pihak luar atau mitra memverifikasi keaslian proposal bertanda tangan?',
    a: 'Cukup pindai QR code pada Lembar Pengesahan Digital atau masukkan ID Tanda Tangan di halaman Verifikasi Dokumen SiPENA. Sistem menampilkan metadata penanda tangan serta pembanding sidik jari SHA-256 berkas PDF.',
  },
  {
    q: 'Bagaimana cara mendapatkan akun untuk ORMAWA/UKM baru?',
    a: 'Pengurus dapat mendaftar melalui halaman Daftar ORMAWA menggunakan email organisasi, memverifikasi tautan email, lalu menunggu aktivasi dan penetapan Dosen Pembina oleh Dekanat.',
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { setRole } = useRolePreview();
  const [verifyInput, setVerifyInput] = useState('33333333-3333-4333-8333-333333333333');
  const [openFaq, setOpenFaq] = useState<number>(0);

  const featuredSubmission = SAMPLE_SUBMISSIONS[0];
  const publicAgendaItems = SAMPLE_SUBMISSIONS.filter(
    (s) => s.status === 'DISETUJUI' || s.status === 'PELAKSANAAN' || s.status === 'REVIEW_DEKANAT',
  ).slice(0, 3);

  const handlePreviewRole = (role: UserRole) => {
    setRole(role);
    router.push('/dashboard');
  };

  const handleQuickVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = verifyInput.trim();
    if (!trimmed) {
      router.push('/verifikasi');
      return;
    }
    router.push(`/verify/${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative border-b border-slate-200/80 bg-white">
        <div className="bg-grid-subtle pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-blue-100/60 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-amber-100/50 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          {/* Left Copy */}
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/90 px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A]">
              <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
              Fakultas Ilmu Komputer · Universitas Sriwijaya · TA 2026/2027
            </div>

            <h1 className="text-3xl font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl">
              Pemberkasan &amp; Jadwal Event ORMAWA{' '}
              <span className="text-[#1E3A8A]">Tanpa Bentrok</span> &amp; Tanpa Kertas
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              <strong>SiPENA</strong> menyatukan pengajuan proposal kegiatan, penguncian slot gedung
              real-time, pengesahan tanda tangan digital berjenjang (Dosen Pembina → BEM → Dekanat),
              hingga pelaporan LPJ/SPJ dalam satu sistem terintegrasi.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button variant="primary" size="lg" asChild>
                <Link href="/register">
                  Daftar Akun ORMAWA
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/agenda">
                  <CalendarDays className="h-4 w-4 text-[#1E3A8A]" />
                  Lihat Agenda Kampus
                </Link>
              </Button>
              <Button variant="ghost" size="lg" asChild>
                <Link href="/dashboard">Pratinjau Dashboard →</Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Slot Anti-Bentrok Otomatis
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                TTD Digital + QR SHA-256
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Standar PDF 10 MB
              </span>
            </div>
          </div>

          {/* Right Live Preview Card */}
          <div className="lg:col-span-6">
            <div className="relative rounded-[18px] border border-slate-200/90 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-6">
              {/* Top chrome */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-2 font-mono text-xs font-semibold text-slate-500">
                    sipena.fasilkom.unsri.ac.id/pengajuan/EVT-2026-0014
                  </span>
                </div>
                <Badge variant="primary" className="text-[11px]">
                  Live Tracking
                </Badge>
              </div>

              {/* Event Summary */}
              <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#1E3A8A]">
                      {featuredSubmission.code}
                    </span>
                    <Badge variant="outline">{featuredSubmission.organizationShort}</Badge>
                  </div>
                  <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">
                    {featuredSubmission.title}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                      {featuredSubmission.eventDateLabel} · {featuredSubmission.eventTimeLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {featuredSubmission.venueName}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <StatusBadge status={featuredSubmission.status} />
                  <SlotStatusBadge status={featuredSubmission.slotStatus} />
                </div>
              </div>

              {/* Compact Stepper */}
              <div className="mt-5 rounded-[12px] border border-slate-100 bg-slate-50/80 p-3.5">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Progres Pengesahan Berjenjang
                </p>
                <StageStepper
                  status={featuredSubmission.status}
                  signatures={featuredSubmission.signatures}
                />
              </div>

              {/* Digital Signature Strip */}
              <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                {featuredSubmission.signatures.map((sig) => (
                  <div
                    key={sig.id}
                    className="rounded-[10px] border border-emerald-200/80 bg-emerald-50/50 p-2.5"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      {sig.stage === 'DEKANAT_PROPOSAL' ? 'DEKANAT' : sig.stage}
                    </div>
                    <p className="mt-1 truncate text-xs font-semibold text-slate-800">
                      {sig.signerName}
                    </p>
                    <p className="text-[10px] text-slate-500">{sig.signedAt}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STAT STRIP */}
      <section className="border-b border-slate-200/80 bg-[#1E3A8A] text-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {STATS.map((item) => (
            <div key={item.label} className="border-l-2 border-[#F59E0B] pl-4">
              <p className="text-2xl font-extrabold tracking-tight sm:text-3xl">{item.value}</p>
              <p className="mt-1 text-sm font-semibold text-blue-100">{item.label}</p>
              <p className="text-xs text-blue-200/80">{item.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. DULU VS SEKARANG */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="primary">Transformasi Layanan Kemahasiswaan</Badge>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Tinggalkan Berkas Cetak &amp; Jadwal Ruangan yang Saling Tumpang Tindih
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Dirancang khusus untuk menjawab kendala birokrasi pengajuan event ORMAWA/UKM di
            lingkungan Fakultas Ilmu Komputer.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <Card className="border-red-200/70 bg-red-50/30">
            <CardContent className="p-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 text-red-600">
                  <XCircle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Cara Manual Sebelumnya</h3>
                  <p className="text-xs text-slate-500">Cetak fisik, grup chat, &amp; koordinasi terpisah</p>
                </div>
              </div>
              <ul className="mt-5 space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  Dua ORMAWA sering mengajukan Aula atau Auditorium pada tanggal &amp; jam yang sama.
                </li>
                <li className="flex items-start gap-2.5">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  Menunggu tanda tangan basah berhari-hari tanpa tahu berkas sedang berhenti di tahap mana.
                </li>
                <li className="flex items-start gap-2.5">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  Revisi proposal tercecer di chat pribadi sehingga versi terbaru membingungkan penelaah.
                </li>
                <li className="flex items-start gap-2.5">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  Tenggat pengumpulan LPJ/SPJ sering terlewat dan arsip akhir tahun sulit direkap.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-emerald-200/80 bg-emerald-50/30">
            <CardContent className="p-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Sekarang dengan SiPENA</h3>
                  <p className="text-xs text-slate-500">Terpusat, anti-bentrok, &amp; terverifikasi QR</p>
                </div>
              </div>
              <ul className="mt-5 space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  Slot gedung langsung terkunci (HOLD → CONFIRMED) saat diajukan sehingga mustahil bentrok.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  Pelacakan real-time 7 tahap lengkap dengan waktu tunggu dan TTD digital berjenjang.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  Riwayat versi PDF (v1, v2, dst.) tersimpan rapi dengan catatan revisi terstruktur.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  Pengingat otomatis LPJ/SPJ pasca-acara serta rekap statistik &amp; audit trail Dekanat.
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 4. ALUR PENGAJUAN 6 LANGKAH */}
      <section id="alur" className="border-y border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="accent">Alur Kerja Resmi</Badge>
              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                6 Langkah dari Pengajuan hingga Arsip Kegiatan
              </h2>
            </div>
            <p className="max-w-md text-sm text-slate-500">
              Setiap tahap memiliki tanggung jawab jelas dan jejak digital yang dapat diaudit.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="group relative rounded-[14px] border border-slate-200 bg-[#F8FAFC] p-5 transition-all hover:border-[#1E3A8A]/40 hover:bg-white hover:shadow-card-hover"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#1E3A8A] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-2xl font-extrabold text-slate-200 transition-colors group-hover:text-blue-200">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. FITUR UNGGULAN */}
      <section id="fitur" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="primary">Kapabilitas Utama</Badge>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Dirancang Sesuai Kebutuhan Nyata Birokrasi Kampus
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <Card key={feat.title} className="transition-all hover:-translate-y-0.5 hover:shadow-card-hover">
                <CardContent className="p-6">
                  <div
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-[10px]',
                      feat.tone,
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.desc}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 6. AGENDA KEGIATAN PUBLIK PREVIEW */}
      <section className="border-y border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="success">Terbuka untuk Sivitas Akademika</Badge>
              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Agenda Kegiatan Fasilkom Mendatang
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Daftar kegiatan resmi ORMAWA/UKM yang telah terjadwal di lingkungan Fasilkom Unsri.
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/agenda">
                Lihat Semua Agenda
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {publicAgendaItems.map((ev) => (
              <Card key={ev.id} className="flex flex-col justify-between transition-all hover:shadow-card-hover">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="primary">{ev.organizationShort}</Badge>
                    <Badge variant="outline">{ev.eventMode}</Badge>
                  </div>
                  <h3 className="mt-3 line-clamp-2 text-base font-bold text-slate-900">
                    {ev.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {ev.description}
                  </p>
                  <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <p className="flex items-center gap-2">
                      <CalendarDays className="h-3.5 w-3.5 text-[#1E3A8A]" />
                      <span className="font-semibold">{ev.eventDateLabel}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-[#1E3A8A]" />
                      <span>{ev.eventTimeLabel}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5 text-[#1E3A8A]" />
                      <span className="truncate">{ev.venueName}</span>
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 7. VERIFIKASI QR BANNER */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[18px] bg-gradient-to-br from-[#1E3A8A] via-[#1E3A8A] to-slate-900 p-6 text-white shadow-lg sm:p-10">
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#F59E0B]/20 blur-2xl" />
          <div className="relative grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-amber-300">
                <QrCode className="h-3.5 w-3.5" />
                Portal Verifikasi Publik Tanpa Login
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Cek Keaslian Lembar Pengesahan Digital SiPENA
              </h2>
              <p className="text-sm leading-relaxed text-blue-100">
                Masukkan ID Tanda Tangan dari QR dokumen atau unggah salinan PDF di halaman
                verifikasi untuk mencocokkan integritas SHA-256 secara instan.
              </p>
            </div>
            <form onSubmit={handleQuickVerify} className="space-y-3 lg:col-span-5">
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  value={verifyInput}
                  onChange={(e) => setVerifyInput(e.target.value)}
                  placeholder="Masukkan ID Tanda Tangan / UUID..."
                  className="h-11 border-white/20 bg-white/95 font-mono text-xs text-slate-900"
                />
                <Button variant="accent" size="lg" type="submit" className="shrink-0">
                  Verifikasi
                </Button>
              </div>
              <div className="flex items-center justify-between text-xs text-blue-200">
                <span>Contoh UUID aktif sudah terisi untuk uji coba.</span>
                <Link href="/verifikasi" className="font-semibold text-amber-300 underline">
                  Halaman Lengkap →
                </Link>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 8. 4 PERAN PENGGUNA + QUICK ROLE PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="primary">Akses Berbasis Peran (RBAC)</Badge>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Satu Platform untuk 4 Peran Ekosistem Kemahasiswaan
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Klik tombol pratinjau di bawah untuk langsung menjelajahi tampilan antarmuka masing-masing
            peran.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ROLE_CARDS.map((card) => (
            <Card
              key={card.role}
              className={cn('flex flex-col justify-between border-t-4', card.accent)}
            >
              <CardContent className="p-5">
                <h3 className="text-base font-extrabold text-slate-900">{card.title}</h3>
                <p className="text-xs font-medium text-slate-500">{card.subtitle}</p>
                <ul className="mt-4 space-y-2 text-xs leading-relaxed text-slate-600">
                  {card.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E3A8A]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <div className="border-t border-slate-100 p-4 pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-between"
                  onClick={() => handlePreviewRole(card.role)}
                >
                  <span>Pratinjau {card.title.split(' ')[0]}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 9. FAQ ACCORDION */}
      <section className="border-t border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge variant="outline">Pertanyaan Umum</Badge>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Hal yang Sering Ditanyakan tentang SiPENA
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-[12px] border border-slate-200 bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-slate-900 hover:bg-slate-50"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 text-slate-500 transition-transform',
                        isOpen && 'rotate-180 text-[#1E3A8A]',
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4 text-sm leading-relaxed text-slate-600">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. CLOSING CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-[16px] border border-blue-200 bg-blue-50/70 p-8 text-center sm:flex-row sm:text-left">
          <div className="max-w-xl">
            <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              Siap Mengajukan Kegiatan ORMAWA Lebih Cepat dan Tertib?
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Masuk dengan akun terdaftar atau daftarkan organisasi kemahasiswaan Anda sekarang.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="outline" size="lg" asChild>
              <Link href="/login">Masuk Akun</Link>
            </Button>
            <Button variant="primary" size="lg" asChild>
              <Link href="/register">Daftar ORMAWA</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
