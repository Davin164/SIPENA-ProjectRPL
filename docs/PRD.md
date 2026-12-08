# PRD Final v4.0 — SiPENA (Frontend-First)

**Sistem Pemberkasan & Penjadwalan Event ORMAWA/UKM — Fakultas Ilmu Komputer, Universitas Sriwijaya**

| | |
|---|---|
| **Versi** | 4.0 — **Unified Master PRD (Frontend-First)** |
| **Tim Penyusun** | Kelompok 3 – SIREG 3C (Adelia Innaa Pertiwi, Allysa Aqilah Putri, Davin Gabriel Jonathan, Elda Mutiara, Muhammad Ihsan Hanif) |
| **Dosen Pengampu** | Gabriel Ekoputra Hartono Cahyadi, M.Kom. |
| **Sumber Acuan** | Laporan Proyek RPL Bab 1–4, Lanjutan Bab 4 (4.7–4.11), Template Laporan RPL (Bab V–VIII), Acuan Figma "RPL Kelompok 3" (halaman `UI REFERENSI`), dan keputusan tim |
| **Strategi Bangun** | **Fase 1: Frontend-First** (Next.js App Router + Mock Data Adapter interaktif untuk demo & evaluasi Prototype II) → **Fase 2: Backend** (Route Handlers `/api/v1` + Prisma + Supabase Auth/Postgres/Storage) → **Fase 3: Pengujian, Bug-Fix & UAT** |
| **Deploy Target** | Vercel (region `sin1` Singapore) + Supabase (region `ap-southeast-1` Singapore) |
| **Status** | Spesifikasi final siap review — **belum mulai coding (workspace bersih menunggu repo baru)** |

### Daftar Perbaikan dari PRD v3.0 (Hasil Audit)
| # | Temuan / Celah pada PRD v3.0 | Perbaikan pada PRD v4.0 |
|---|---|---|
| 1 | Arah masih *Backend-first* (mengasumsikan API sudah terpasang di repo lama) | Diubah menjadi **Frontend-First** dengan lapisan *Data Adapter* (`mock` ↔ `api`) sehingga seluruh alur 4 role, demo Prototype II, dan pengujian UI berjalan tuntas sejak Fase 1 sebelum disambungkan ke Supabase |
| 2 | Dashboard **Dosen Pembina** dan **BEM** belum dirinci (hanya ORMAWA & Dekanat) | Ditambahkan spesifikasi lengkap Dashboard Pembina (§6.3.1) dan Dashboard BEM (§6.3.2) |
| 3 | Bagian **Testing & Bug** belum lengkap: `TC-31` & `TC-32` terlewat; belum ada protokol *bug tracking*, *severity*, *retest*, dan format Tabel 14/15/16 sesuai Template Bab VI | Ditambahkan §11 lengkap: seluruh **TC-01 s.d. TC-35** + **TC-36 s.d. TC-40** (anti-bentrok, konkurensi, publik), protokol siklus hidup bug & retest (Tabel 15), panduan UAT/evaluasi (Bab 4.10 & 6.6), dan Matriks Keterlacakan penuh (Tabel 16) |
| 4 | Pesan sistem 4.7.6 belum dicantumkan verbatim; tombol hapus master data (TC-25) bisa membingungkan bila hanya ada "Nonaktifkan" | Dicantumkan tabel kanonis seluruh 13 pesan 4.7.6 verbatim (§7.1); Master Data menyediakan aksi **Nonaktifkan** (utama) dan **Hapus** (hanya untuk data tak terpakai; data terpakai ditolak dengan pesan tepat sesuai TC-25) |
| 5 | Aturan middleware `/pengajuan/*` ambigu antara ORMAWA dan Reviewer | Dipisahkan tegas per sub-rute (§5.3) |
| 6 | Celah backend (BE-1 s.d. BE-7: cookie auth, dashboard summary, `targetParticipants`, agenda publik) masih terpisah dari kontrak utama | Disatukan ke kontrak API & model data tunggal (§9) agar Fase 1 (Mock) dan Fase 2 (Backend) memakai tipe & skema Zod yang 100% identik |

> [!NOTE]
> File Figma belum dapat dibuka langsung lewat browser otomatis karena remote debugging Chrome belum aktif saat PRD disusun. Seluruh pemetaan layar mengacu pada dokumentasi frame Figma di Laporan 4.7.3–4.7.7 (termasuk Node ID), dengan perombakan visual dashboard dan penambahan landing page publik sesuai arahan. Jika frame node `57:5718` memiliki elemen khusus yang belum tercatat di 4.7.7, akan diselaraskan sebelum coding dimulai.

---

## 1. Ringkasan Produk

**SiPENA** adalah aplikasi web responsif untuk mendigitalisasi administrasi pemberkasan dan penjadwalan event ORMAWA/UKM Fasilkom Unsri secara menyeluruh:

1. **Situs Publik (tanpa login):** Landing page informatif, agenda kegiatan Fasilkom (hanya event disetujui), halaman verifikasi keaslian dokumen digital lewat QR/hash SHA-256, serta autentikasi (Login, Registrasi ORMAWA, Reset Password).
2. **Aplikasi Kerja (login, berbasis RBAC 4 role):** Pengajuan proposal + **penguncian jadwal gedung anti-bentrok** → verifikasi berjenjang (**Dosen Pembina → BEM → Dekanat**) dengan TTD digital & revisi berulang → pelaksanaan → penyerahan & verifikasi **LPJ/SPJ** langsung oleh Dekanat → arsip, notifikasi, log audit, dan laporan rekapitulasi.

### 1.1 Masalah yang Diselesaikan (M-01 s.d. M-08)
- **M-01:** Pengajuan & TTD tatap muka di Kampus Bukit bentrok jadwal kuliah.
- **M-02:** Revisi mengharuskan cetak ulang dan bolak-balik menemui Pembina, BEM, dan Dekanat.
- **M-03:** Berkas fisik rentan hilang, rusak, atau tertinggal.
- **M-04:** Status pengajuan tidak transparan; pengurus harus bertanya manual.
- **M-05:** Riwayat versi berkas dan catatan revisi tidak terpusat.
- **M-06:** Dekanat kesulitan menyusun laporan rekapitulasi kegiatan.
- **M-07:** Urutan verifikasi (Pembina → BEM → Dekanat) tidak terjaga; risiko berkas diteruskan sebelum TTD lengkap.
- **M-08:** LPJ/SPJ sering terlambat dan tidak terikat ke pengajuan proposalnya.
- **Tambahan (Keputusan Tim):** Bentrok jadwal penggunaan gedung/ruangan antar-ORMAWA pada jam yang sama.

### 1.2 Tujuan & Indikator Keberhasilan
| # | Tujuan | Indikator Terukur |
|---|---|---|
| G1 | Pengajuan proposal & LPJ/SPJ daring yang valid | Wizard selesai tanpa bantuan dalam ≤ 10 menit; validasi menolak non-PDF, > 10 MB, dan form kosong dengan pesan 4.7.6 |
| G2 | Alur verifikasi berjenjang & revisi berulang | State machine berjalan ketat; forward ke BEM wajib TTD Pembina (AB-01), ke Dekanat wajib TTD Pembina + BEM (AB-02); revisi wajib catatan (AB-03) |
| G3 | Anti-bentrok gedung & keamanan konkurensi | Slot gedung terkunci sejak submit (`HOLD`); slot terisi tidak bisa dipilih di UI dan ditolak keras oleh exclusion constraint DB; 0 approve ganda |
| G4 | TTD digital, notifikasi, riwayat & laporan | TTD + QR tersemat di Lembar Pengesahan PDF, SHA-256 terverifikasi publik; notifikasi & audit log tercatat di setiap transisi; export PDF/Excel berjalan |
| G5 | Responsif & mudah dipakai | Berjalan penuh pada 360 px (mobile) hingga 1440 px (desktop); Lighthouse a11y ≥ 95 |
| G6 | Siap uji & terdokumentasi untuk Laporan Bab V–VI | 100% test case **TC-01 s.d. TC-40** teruji, zero bug Critical/High, ≥ 2 siklus evaluasi prototype terdokumentasi |

---

## 2. Pengguna & Peran (RBAC)

| Peran | Kode | Cara Mendapat Akun | Hak Akses & Ruang Lingkup Data |
|---|---|---|---|
| **Publik / Pengunjung** | `GUEST` | Tanpa akun | Landing page, agenda event disetujui (baca-saja), verifikasi dokumen QR/hash, registrasi ORMAWA, login |
| **Organisasi / UKM** | `ORMAWA` | Registrasi mandiri → verifikasi email → **diaktifkan Dekanat** | Hanya data & pengajuan milik organisasinya: buat/edit draft, pilih slot gedung, submit, revisi, upload LPJ/SPJ, pantau timeline |
| **Dosen Pembina** | `PEMBINA` | Dibuat Dekanat | Hanya pengajuan dari organisasi yang ia bina (`organization_pembina` aktif): telaah tahap 1, approve/revisi, TTD, teruskan ke BEM |
| **BEM (Ketua BEM)** | `BEM` | Dibuat Dekanat | Pengajuan yang sudah lolos & ditandatangani Pembina (status ≥ `REVIEW_BEM`) + riwayat yang pernah ia telaah: telaah tahap 2, approve/revisi, TTD, teruskan ke Dekanat |
| **Dekanat** | `DEKANAT` | Seed awal / dibuat Dekanat | Seluruh data: pengesahan final + TTD, verifikasi LPJ/SPJ & arsip, monitoring semua organisasi, laporan & export, master data, blokir gedung, periode pengajuan, pengaturan, log audit |

---

## 3. Ruang Lingkup & Keputusan Telaah Figma (CH-01 s.d. CH-07)

### 3.1 In Scope
- **Fase 1 (Frontend-First):** Landing page publik, agenda publik, verifikasi dokumen, halaman auth, seluruh dashboard 4 role, wizard pengajuan + **VenueSlotPicker anti-bentrok**, detail & timeline, form LPJ/SPJ, ruang telaah split-screen + PDF viewer + dialog TTD, modul Dekanat (LPJ, semua pengajuan, laporan, master data, kalender, periode, log audit, pengaturan), pusat notifikasi, profil & kanvas spesimen TTD — berjalan penuh di atas **Typed Mock Service Adapter** (`localStorage`).
- **Fase 2 (Backend & Integrasi):** Next.js Route Handlers `/api/v1/*`, Prisma ORM, Supabase (Postgres + `btree_gist` exclusion constraint + trigger append-only + RLS, Supabase Auth cookie session, Supabase Storage private buckets signed URL), `pdf-lib` + `qrcode` Lembar Pengesahan Digital, `exceljs` + `pdf-lib` export laporan, Resend email opsional, Vercel Cron harian, OpenAPI 3.1 + Scalar docs.
- **Fase 3 (Pengujian & Bug-Fix):** Unit/komponen test, E2E Playwright (TC-01..TC-40), concurrency test DB, bug-fix sprint, UAT / simulasi UAT.

### 3.2 Out of Scope & Keputusan CH-01 s.d. CH-07
| ID Laporan | Elemen di Figma | Keputusan Final | Catatan untuk Laporan |
|---|---|---|---|
| **CH-01** | Penjadwalan & Periode Pengajuan (AB-07 vs Indikator 1.3 poin 3) | **Masuk MVP (KF-18):** Dekanat dapat mengatur periode pengajuan + toggle aktif/nonaktif. Jika tidak ada periode aktif atau toggle nonaktif → terbuka sepanjang tahun; jika aktif → di luar periode ditolak. Kalender event tersedia | Perbarui AB-07 & tambah KF-18 di laporan |
| **CH-02** | Komposisi pendanaan, kalkulasi RAB, realisasi BOPTN, lampiran Excel | **Out of Scope.** RAB tetap berada di dalam PDF proposal; unggahan ketat PDF saja (KNF-12) | Sesuai batasan 1.5 |
| **CH-03** | Verifikator Sarpras/PPT & integrasi otomatis sarpras | **Verifikator Sarpras tidak dibuat.** Namun **penguncian jadwal gedung anti-bentrok tetap masuk MVP** (keputusan tim) dan dikelola langsung oleh Dekanat di Master Gedung & Blokir Gedung | Perbarui redaksi CH-03 agar sinkron |
| **CH-04** | Opsi format e-Sign BSrE BSSN | **Out of Scope.** MVP memakai TTD elektronik visual + Lembar Pengesahan PDF + SHA-256 + **QR Verifikasi Publik** | Arsitektur modul TTD disiapkan agar mudah diganti ke PSrE/BSrE |
| **CH-05** | Tombol Tolak Final, Batalkan Pengajuan, Batch Otorisasi | **Batalkan Pengajuan (`DIBATALKAN`) masuk MVP** (sekaligus melepas slot gedung & mendukung kedaluwarsa revisi otomatis). **Tolak final** & **Batch Otorisasi** tidak masuk MVP | Catat `DIBATALKAN` pada enum status 4.8.3 |
| **CH-06** | Rubrik telaah substantif (IKU, standar biaya, K3) | **Diganti** kolom catatan telaah bebas (wajib saat revisi) | Rubrik dicatat sebagai pengembangan lanjutan |
| **CH-07** | Istilah "Dospem", "PPT", "BPH Ormawa", lokasi & tahun 2024/2025 | **Diseragamkan:** Organisasi/UKM, Dosen Pembina, BEM, Dekanat; data contoh tahun akademik **2026/2027** | Konsisten di seluruh UI & seed |
| Lainnya | Keuangan/pembayaran, presensi peserta, SIAKAD, mobile native, WhatsApp | **Out of Scope** | Sesuai Bab 1.5 |

---

## 4. Design System & Identitas Visual

Desain antarmuka dimodifikasi menjadi lebih modern, rapi, dan konsisten sambil mempertahankan struktur fungsional dari Figma acuan.

### 4.1 Karakter & Palet Warna
Karakter visual: **akademik, bersih, tepercaya, dan fokus pada kejelasan status**. Latar terang (`#F8FAFC`), kartu putih bersih, warna utama indigo kampus, aksen emas hangat untuk CTA penting dan identitas Unsri. Mode gelap = P2.

| Token | Kode Hex | Penggunaan |
|---|---|---|
| `primary` | `#1E3A8A` (hover `#1E40AF`, soft `#EFF6FF`) | Tombol utama, menu sidebar aktif, link utama |
| `accent` | `#F59E0B` (hover `#D97706`, soft `#FEF3C7`) | Sorotan CTA landing, badge TTD digital, identitas Fasilkom/Unsri |
| `background` | `#F8FAFC` | Latar kanvas halaman |
| `surface` | `#FFFFFF` | Kartu, tabel, modal, sidebar |
| `border` | `#E2E8F0` | Garis pemisah & border kartu |
| `text` / `text-muted` | `#0F172A` / `#64748B` | Teks utama / keterangan sekunder |
| `success` | `#16A34A` (bg `#DCFCE7`) | Disetujui, arsip selesai, dokumen asli |
| `warning` | `#D97706` (bg `#FEF3C7`) | Status revisi, tenggat mendekat, slot `HOLD` |
| `danger` | `#DC2626` (bg `#FEE2E2`) | Error validasi, dibatalkan, bentrok jadwal, dokumen diubah |
| `info` | `#0284C7` (bg `#E0F2FE`) | Sedang ditelaah (Pembina/BEM/LPJ) |
| `royal` | `#6D28D9` (bg `#EDE9FE`) | Menunggu pengesahan final Dekanat |

Semua pasangan teks dan latar wajib memenuhi kontras **WCAG 2.1 AA (≥ 4.5:1)**.

### 4.2 Tipografi, Bentuk & Ikon
- **Font UI:** `Plus Jakarta Sans` via `next/font`. **Font Monospace:** `JetBrains Mono` untuk kode pengajuan (`EVT-2026-0001`), hash SHA-256, dan ID TTD.
- **Skala:** Display 48/56 px (Hero landing), H1 28–30 px, H2 22–24 px, H3 18–20 px, Body 14–16 px, Caption 12 px.
- **Radius:** Kartu `12px`, tombol/input `8px`, badge status `9999px` (pill).
- **Lebar maksimal konten:** Landing `1200px`, Dashboard `1280px` (acuan desktop 1440 px).
- **Ikon:** `lucide-react` (konsisten 1 gaya stroke).

### 4.3 Tabel Label Status Kanonis (Prinsip 4.7.1: Warna + Teks + Ikon)
| Status API | Label UI | Token Warna | Ikon |
|---|---|---|---|
| `DRAFT` | Draft | Abu-abu (`slate`) | `FileEdit` |
| `REVIEW_PEMBINA` | Ditelaah Dosen Pembina | `info` | `Clock` |
| `REVISI_PEMBINA` | Revisi dari Pembina | `warning` | `RotateCcw` |
| `REVIEW_BEM` | Ditelaah BEM | `info` | `Clock` |
| `REVISI_BEM` | Revisi dari BEM | `warning` | `RotateCcw` |
| `REVIEW_DEKANAT` | Menunggu Pengesahan Dekanat | `royal` | `Stamp` |
| `REVISI_DEKANAT` | Revisi dari Dekanat | `warning` | `RotateCcw` |
| `DISETUJUI` | Disetujui | `success` | `CheckCircle2` |
| `PELAKSANAAN` | Sedang Berlangsung | `primary` | `Flag` |
| `MENUNGGU_VERIFIKASI_LPJ_SPJ` | LPJ/SPJ Diverifikasi | `info` | `FolderCheck` |
| `REVISI_LPJ_SPJ` | Revisi LPJ/SPJ | `warning` | `RotateCcw` |
| `SELESAI_ARSIP` | Selesai & Diarsipkan | `success` (gelap) | `Archive` |
| `DIBATALKAN` | Dibatalkan | `danger` | `XCircle` |

Legenda slot gedung: **Tersedia** (putih/border abu), **Pilihan Anda** (`primary`), **Terkunci / HOLD** (kuning bergaris diagonal), **Dikonfirmasi / CONFIRMED** (merah lembut, ikon gembok), **Diblokir Dekanat / BLOCK** (abu gelap bergaris, ikon larangan).

### 4.4 Komponen UI Inti (dibangun di atas `shadcn/ui`)
`StatusBadge`, `StageStepper`, `KpiCard`, `DataTable` (filter/sort/paginasi + auto-card di mobile), `FileDropzone`, `PdfViewer`, `VenueSlotPicker`, `Timeline`, `SignatureDialog`, `ConfirmDialog`, `ConflictDialog`, `ConcurrencyDialog`, `EmptyState`, `ErrorState`, `PageHeader`, `HashText`, `RelativeTime` (WIB).

---

## 5. Arsitektur Informasi & Navigasi

### 5.1 Peta Rute Aplikasi

```mermaid
flowchart TD
    PUB["Situs Publik"] --> P1["/ Landing Page"]
    PUB --> P2["/agenda Agenda Kegiatan Publik"]
    PUB --> P3["/verifikasi & /verify/[signatureId] Verifikasi Dokumen"]
    PUB --> P4["/login · /register · /verify-email · /lupa-password · /reset-password"]

    APP["Aplikasi Kerja (Login)"] --> A1["/dashboard (adaptif per role)"]
    APP --> A2["/kalender Kalender Gedung"]
    APP --> A3["/notifikasi Pusat Notifikasi"]
    APP --> A4["/profil Profil & Spesimen TTD"]

    APP --> OR["Area ORMAWA"]
    OR --> OR1["/pengajuan Riwayat Pengajuan"]
    OR --> OR2["/pengajuan/baru Wizard Pengajuan"]
    OR --> OR3["/pengajuan/[id] Detail Pengajuan (juga baca oleh reviewer)"]
    OR --> OR4["/pengajuan/[id]/edit Ubah Draft / Revisi"]
    OR --> OR5["/pengajuan/[id]/lpj Form LPJ & SPJ"]

    APP --> RV["Area Reviewer (Pembina · BEM · Dekanat)"]
    RV --> RV1["/telaah Antrean Telaah / Pengesahan"]
    RV --> RV2["/telaah/[id] Ruang Telaah Split-Screen + TTD"]

    APP --> DK["Area Dekanat"]
    DK --> DK1["/dekanat/pengajuan Semua Pengajuan"]
    DK --> DK2["/dekanat/lpj & /dekanat/lpj/[id] Verifikasi LPJ/SPJ"]
    DK --> DK3["/dekanat/laporan Laporan & Export PDF/Excel"]
    DK --> DK4["/dekanat/master/organisasi · pengguna · gedung"]
    DK --> DK5["/dekanat/periode Periode Pengajuan"]
    DK --> DK6["/dekanat/log-aktivitas Log Aktivitas & TTD"]
    DK --> DK7["/dekanat/pengaturan Pengaturan Sistem"]
```

> Path `/verify/[signatureId]`, `/reset-password`, dan `/verify-email` wajib tetap persis karena menjadi target QR Lembar Pengesahan dan email autentikasi Supabase.

### 5.2 Menu Sidebar per Role (RBAC)
| ORMAWA | Dosen Pembina | BEM | Dekanat |
|---|---|---|---|
| Dashboard | Dashboard | Dashboard | Dashboard |
| Pengajuan Baru | Antrean Telaah *(badge)* | Antrean Telaah *(badge)* | Pengesahan Proposal *(badge)* |
| Riwayat Pengajuan | Kalender Gedung | Kalender Gedung | Verifikasi LPJ/SPJ *(badge)* |
| Kalender Gedung | Notifikasi *(badge)* | Notifikasi *(badge)* | Semua Pengajuan |
| Notifikasi *(badge)* | Profil & TTD | Profil & TTD | Kalender Gedung |
| Profil | | | Laporan Rekapitulasi |
| | | | Master Data ▸ Organisasi *(badge aktivasi)* · Pengguna · Gedung |
| | | | Periode Pengajuan |
| | | | Log Aktivitas & TTD |
| | | | Pengaturan |

### 5.3 Aturan Proteksi Rute (Tanpa Ambiguitas)
| Pola Rute | Akses Diizinkan | Perilaku Jika Tidak Berhak |
|---|---|---|
| `/`, `/agenda`, `/verifikasi`, `/verify/*` | Publik (`/` redirect ke `/dashboard` jika sudah login) | — |
| `/login`, `/register`, `/lupa-password`, `/reset-password`, `/verify-email` | Belum login | Sudah login → redirect `/dashboard` |
| `/dashboard`, `/kalender`, `/notifikasi`, `/profil` | Semua role login | Belum login → `/login?next=<url>` |
| `/pengajuan`, `/pengajuan/baru`, `/pengajuan/[id]/edit`, `/pengajuan/[id]/lpj` | **Hanya `ORMAWA`** | Halaman 403 `"Anda tidak memiliki akses ke halaman ini"` |
| `/pengajuan/[id]` (Detail) | `ORMAWA` (org sendiri), `PEMBINA` (org binaan), `BEM` (≥ REVIEW_BEM), `DEKANAT` (semua) | 404/403 sesuai data guard |
| `/telaah`, `/telaah/[id]` | `PEMBINA`, `BEM`, `DEKANAT` | Halaman 403 |
| `/dekanat/*` | **Hanya `DEKANAT`** | Halaman 403 |

### 5.4 Kerangka Aplikasi (App Shell)
- **Desktop (≥ 1024 px):** Sidebar kiri `264px` (collapsible ke `72px`), Topbar berisi breadcrumb, pencarian cepat `Ctrl/⌘ K`, lonceng notifikasi, dan dropdown profil (+ *Demo Role Switcher* khusus saat `DATA_MODE=mock`).
- **Tablet (768–1023 px):** Sidebar ikon.
- **Mobile (< 768 px):** Sidebar menjadi drawer (`Sheet`), tombol aksi utama menempel di bawah layar (*sticky action bar*).
- **Banner Global:** (1) Pengumuman maintenance (KNF-05); (2) Peringatan bagi Pembina/BEM/Dekanat yang belum mengunggah spesimen TTD; (3) Pemberitahuan bila periode pengajuan sedang ditutup.

### 5.5 Pemetaan Frame Figma (4.7.7) → Halaman PRD
| Frame Figma (Node ID) | Halaman PRD | Penyesuaian |
|---|---|---|
| `hal login` (`21:2`) | `/login` | Dilengkapi 2 kolom modern, lupa password, link registrasi, error 4.7.6 |
| `Dashboard Utama - BPH Ormawa UNSRI` (`41:5652`) | `/dashboard` (ORMAWA) | Dirombak: tambah panel "Perlu Tindakan", mini stepper di tabel, mini kalender; istilah "BPH" → Organisasi/UKM |
| `Form Pengajuan Terpadu - Proposal & LPJ UNSRI` (`41:4541`) | `/pengajuan/baru`, `/pengajuan/[id]/lpj` | Dipisah menjadi Wizard Proposal & Form LPJ/SPJ terpisah; hapus RAB/Excel; tambah **VenueSlotPicker** |
| `Pusat Telaah & Verifikasi Berkas - Dospem & PPT UNSRI` (`41:6292`) | `/telaah`, `/telaah/[id]` | Split-screen 60:40; rubrik diganti catatan; hapus aktor PPT/Sarpras; tambah stepper Keputusan → TTD → Teruskan |
| `Lembar Pratinjau Dokumen & E-Sign Sah` (`41:2`) | `SignatureDialog` di `/telaah/[id]` | Hapus opsi BSrE; pakai Lembar Pengesahan Digital otomatis + QR |
| `Pengesahan & Monitoring Eksekutif - Dekanat UNSRI` (`41:5142`) | `/dashboard` (Dekanat), `/telaah`, `/dekanat/log-aktivitas` | Hapus Batch Otorisasi; tambah grafik tren, LPJ terlambat, buku registrasi dokumen |
| `Kalender & Penjadwalan Event` (`41:3853`) | `/kalender`, `/dekanat/periode`, `/agenda` | Tambah tampilan per gedung, legenda slot terkunci, aksi blokir gedung Dekanat |
| Frame node `57:5718` | Diselaraskan bila ada elemen baru | Dicek saat akses Figma tersedia |
| *(Belum ada di Figma)* | Landing, Registrasi, Dashboard Pembina & BEM, Detail Pengajuan, Verifikasi LPJ, Laporan, Master Data, Notifikasi, Profil, Verifikasi QR | **Dirancang lengkap di PRD ini** |

---

## 6. Spesifikasi Halaman

### 6.1 Situs Publik (User Belum Login)

#### 6.1.1 Landing Page `/`
Dirancang khusus untuk pengunjung yang belum login (pengguna yang sudah login otomatis masuk ke `/dashboard`).

| # | Section | Konten & Elemen |
|---|---|---|
| 1 | **Navbar Sticky** | Logo SiPENA · Beranda · Alur · Fitur · Agenda · Verifikasi Dokumen · tombol **Masuk** · **Daftarkan Organisasi** (CTA). Mobile: drawer |
| 2 | **Hero** | Headline: *"Urus Proposal, Jadwal Gedung, dan LPJ Event Tanpa Bolak-balik ke Kampus"*. Subheadline menjelaskan alur daring ORMAWA/UKM Fasilkom Unsri. CTA: **Daftarkan Organisasi** (`/register`) & **Masuk** (`/login`). Visual kanan: pratinjau interaktif kartu dashboard & status badge ("Disetujui Dekanat ✓", "Slot Aula Terkunci") |
| 3 | **Statistik Ringkas** | Event disetujui · Organisasi terdaftar · Dokumen bertanda tangan digital · Rata-rata waktu proses |
| 4 | **Masalah vs Solusi** | 3 kartu perbandingan: Datang fisik ke Kampus Bukit → Ajukan 24/7 daring; Status tak jelas → Timeline real-time; Bentrok ruangan & berkas hilang → Slot gedung terkunci & arsip berversi |
| 5 | **Alur Kerja 6 Langkah** | Stepper visual: ① Ajukan Proposal & Kunci Gedung → ② Telaah & TTD Pembina → ③ Telaah & TTD BEM → ④ Pengesahan Dekanat → ⑤ Pelaksanaan & Unggah LPJ/SPJ → ⑥ Arsip Digital |
| 6 | **6 Fitur Unggulan** | Tanda Tangan Digital & QR · Anti-Bentrok Gedung Otomatis · Revisi Berversi Tanpa Cetak · Notifikasi Real-Time · Riwayat & Audit Trail · Laporan Rekap PDF/Excel |
| 7 | **Agenda Kegiatan Mendatang** | 6 event terdekat berstatus Disetujui (judul, organisasi, tanggal-jam WIB, gedung) + tautan "Lihat Semua Agenda" (`/agenda`) |
| 8 | **Banner Verifikasi Dokumen** | *"Ingin memastikan keaslian lembar pengesahan SiPENA?"* + tombol **Verifikasi Dokumen** (`/verifikasi`) |
| 9 | **4 Peran Pengguna** | Kartu ringkas peran Organisasi/UKM, Dosen Pembina, BEM, dan Dekanat |
| 10 | **FAQ Accordion** | Siapa yang bisa mendaftar? · Format berkas (PDF ≤ 10 MB)? · Bagaimana aturan kunci gedung? · Apakah TTD digital bisa diverifikasi? · Kapan LPJ/SPJ wajib dikumpulkan? |
| 11 | **CTA Penutup & Footer** | Ajakan mulai + identitas Fasilkom Universitas Sriwijaya, Jl. Raya Palembang–Prabumulih Km 32, Indralaya, Ogan Ilir, tautan cepat, © 2026 Kelompok 3 SIREG 3C |

#### 6.1.2 Agenda Kegiatan Publik `/agenda`
Kalender bulanan + daftar event berstatus `DISETUJUI`, `PELAKSANAAN`, dan `SELESAI_ARSIP` (hanya baca). Filter bulan, gedung, dan organisasi. Tidak menampilkan dokumen, catatan revisi, atau data pribadi pengurus.

#### 6.1.3 Verifikasi Dokumen `/verifikasi` & `/verify/[signatureId]`
- `/verifikasi`: kolom input ID tanda tangan (UUID) → tombol **Periksa** mengarah ke `/verify/[id]`.
- `/verify/[signatureId]`:
  1. Menampilkan metadata TTD: kode & judul kegiatan, organisasi, penandatangan, jabatan, tahap, waktu (WIB), dan hash SHA-256 (`HashText` + tombol salin).
  2. Area **"Cek Keaslian File PDF"**: pengguna memilih file PDF → browser menghitung **SHA-256 secara lokal via Web Crypto API** (file tidak diunggah ke server) → cocokkan dengan hash arsip.
  3. Banner hasil tegas: ✅ **"Dokumen ASLI — hash SHA-256 cocok dengan arsip SiPENA"** (hijau) atau ❌ **"TIDAK COCOK — dokumen telah diubah atau tidak sesuai"** (merah).

#### 6.1.4 Halaman Auth
- **`/login`:** Layout 2 kolom (kiri: ilustrasi/identitas Fasilkom, disembunyikan di mobile; kanan: form Email, Password + toggle visibility, tombol **Masuk**, tautan Lupa Password & Daftar Organisasi). Di mode prototype/mock tersedia tombol cepat *"Pilih Akun Demo (4 Role)"* untuk memudahkan evaluasi & testing.
- **`/register`:** Form pendaftaran ORMAWA (Nama Organisasi, Singkatan, Deskripsi opsional, Nama PIC, No. HP opsional, Email, Password + indikator kekuatan min. 8 karakter, Konfirmasi Password). Sukses → layar konfirmasi "Cek email untuk verifikasi & tunggu aktivasi dari Dekanat".
- **`/verify-email`, `/lupa-password`, `/reset-password`:** Sesuai alur Supabase Auth & pesan generik anti-enumerasi.

---

### 6.2 Halaman Organisasi / UKM

#### 6.2.1 Dashboard ORMAWA `/dashboard`
1. **Header sapaan** ("Halo, HIMSI") + tombol **+ Buat Pengajuan Baru** (jika periode ditutup, tampil info periode & tombol nonaktif).
2. **4 Kartu KPI** (bisa diklik untuk filter): Total Usulan · Disetujui · Sedang Ditelaah · Butuh Revisi.
3. **Panel "Perlu Tindakan"**: sorotan item mendesak (revisi beserta sisa hari sebelum kedaluwarsa, LPJ jatuh tempo/terlambat, draft belum dikirim) dengan tombol aksi langsung.
4. **Tabel Pelacakan Pengajuan**: tab **Semua / Proposal / LPJ**; kolom Kode, Judul, Tanggal Event, Gedung, Mini Stepper Tahap, `StatusBadge`, Diperbarui, aksi Lihat.
5. **Kolom kanan (desktop):** Mini kalender kegiatan organisasi + 5 log aktivitas terbaru.

#### 6.2.2 Riwayat Pengajuan `/pengajuan`
`DataTable` lengkap dengan filter multi-status, rentang tanggal event, pencarian kode/judul, dan urutan. Di layar mobile otomatis berubah menjadi daftar kartu.

#### 6.2.3 Wizard Pengajuan Proposal `/pengajuan/baru` & `/pengajuan/[id]/edit`
Stepper 4 tahap dengan **bilah aksi menempel di bawah**: **Simpan Draft** · **Pratinjau Berkas** · **Kirim ke Dosen Pembina** (atau **Kirim Ulang Revisi** saat mode revisi).
- **Langkah 1 — Detail Kegiatan:** Judul event, deskripsi/ringkasan, target peserta (opsional), rundown/timeline dinamis (tambah/hapus baris waktu & kegiatan).
- **Langkah 2 — Waktu & Gedung (`VenueSlotPicker` Anti-Bentrok) ⭐:**
  - Pilih mode event (`OFFLINE` / `ONLINE` / `HYBRID`) dan link daring bila online/hybrid.
  - Tambah satu atau lebih sesi (maks. 30 sesi; per sesi: label sesi, tanggal, jam mulai–selesai, gedung).
  - **Grid Visual Gedung × Jam (06.00–22.00 per 30 menit):** menampilkan semua slot `HOLD`, `CONFIRMED`, dan `BLOCK` dari ORMAWA lain maupun Dekanat. Hover/tap menampilkan detail pemakai (*"Terkunci · Seminar HIMSI · 08.00–12.00"*).
  - **Slot yang sudah terisi tidak bisa dipilih** (kursor terkunci, drag berhenti di batas slot). Aturan batas setengah-terbuka `[mulai, selesai)` berlaku (08.00–10.00 tidak bentrok dengan 10.00–12.00).
  - Input manual jam/gedung juga tersedia dan dicek otomatis (`POST /schedules/check`, debounce 400 ms) dengan status ✓ Tersedia / ✕ Bentrok.
  - Di mobile, grid berubah menjadi daftar gedung dengan pilihan slot kosong yang bisa diketuk.
  - Catatan jelas: *"Draft belum mengunci gedung. Slot gedung dikunci secara eksklusif untuk Anda begitu pengajuan dikirim."*
  - Jika saat Simpan/Kirim terjadi bentrok balapan (`SCHEDULE_CONFLICT`), muncul **`ConflictDialog`** menampilkan sesi mana yang bentrok, organisasi penyebab, dan tombol pilih ulang slot.
- **Langkah 3 — Berkas Proposal:** `FileDropzone` PDF (validasi ekstensi, MIME `application/pdf`, magic bytes `%PDF-`, maks 10 MB di browser sebelum upload + progres upload) dan kolom keterangan berkas.
- **Langkah 4 — Tinjau & Kirim:** Ringkasan lengkap, pratinjau PDF, checklist kelengkapan (tombol Kirim nonaktif jika ada yang kurang beserta daftar kekurangannya).
- **Mode Revisi (`/pengajuan/[id]/edit`):** Banner kuning menampilkan catatan revisi reviewer, tahap peminta, dan sisa hari kedaluwarsa. Wajib mengunggah berkas proposal versi baru sebelum tombol **Kirim Ulang Revisi** aktif.

#### 6.2.4 Detail Pengajuan `/pengajuan/[id]`
- Header: kode (mono), judul, `StatusBadge`, organisasi, tombol aksi dinamis **hanya dari `allowedActions`** (Edit, Unggah Revisi, Kirim, Kirim Ulang, Batalkan, Isi LPJ/SPJ, Hapus Draft).
- `StageStepper` besar (Pengajuan → Pembina → BEM → Dekanat → Pelaksanaan → LPJ/SPJ → Arsip) menampilkan nama penandatangan & waktu tiap tahap.
- Kartu catatan revisi terbaru (bila status revisi) dengan tombol cepat ke edit revisi.
- 4 Tab: **Ringkasan** · **Jadwal & Gedung** (beserta status kunci slot) · **Dokumen** (semua versi asli & bertanda tangan, pratinjau, unduh, SHA-256) · **Timeline** (gabungan perubahan status, review, TTD urut kronologis).
- Aksi **Batalkan**: membuka `ConfirmDialog` dengan alasan wajib (kecuali DRAFT) + peringatan bahwa slot gedung akan dilepas.

#### 6.2.5 Form LPJ/SPJ `/pengajuan/[id]/lpj`
- Terkunci sebelum acara selesai (menampilkan pesan 4.7.6: `"LPJ/SPJ hanya dapat diajukan setelah kegiatan selesai"` + hitung mundur).
- Kartu info event + tenggat LPJ (merah jika lewat).
- Dua `FileDropzone` terpisah: **LPJ (PDF)** dan **SPJ (PDF)** + keterangan berkas + riwayat versi.
- Tombol **Kirim ke Dekanat** aktif hanya jika kedua berkas (LPJ & SPJ) tersedia.

---

### 6.3 Halaman Dosen Pembina & BEM

#### 6.3.1 Dashboard Dosen Pembina `/dashboard` *(Baru — melengkapi celah v3.0)*
1. **Header sapaan** + banner peringatan bila spesimen TTD belum diunggah (tautan langsung ke `/profil`).
2. **4 Kartu KPI:** Menunggu Telaah Saya · Menunggu TTD / Teruskan ke BEM · Total Disetujui · Sedang Revisi ORMAWA.
3. **Antrean Prioritas (5 terlama menunggu):** kartu ringkas dengan tombol langsung **Mulai Telaah** (`/telaah/[id]`).
4. **Panel Organisasi Binaan:** daftar organisasi yang dibina beserta jumlah event aktif masing-masing.
5. **Aktivitas Terbaru:** 5 aksi telaah/TTD terakhir.

#### 6.3.2 Dashboard BEM `/dashboard` *(Baru — melengkapi celah v3.0)*
1. **Header sapaan** + banner peringatan bila spesimen TTD belum diunggah.
2. **4 Kartu KPI:** Menunggu Telaah BEM (lolos Pembina) · Siap Diteruskan ke Dekanat · Diteruskan Bulan Ini · Sedang Revisi.
3. **Antrean Prioritas (5 terlama menunggu):** menampilkan ringkasan catatan persetujuan Pembina + tombol **Mulai Telaah**.
4. **Mini Kalender Event Fasilkom** (event `HOLD` & `CONFIRMED` mendatang) + 5 aktivitas terbaru.

#### 6.3.3 Antrean Telaah `/telaah`
- Dipakai oleh **Pembina**, **BEM**, dan **Dekanat** (judul untuk Dekanat: *Pengesahan Proposal*).
- Tab: **Menunggu Telaah Saya** (`queue=true`) · **Semua Berkas Masuk**.
- Pencarian kode/judul, filter organisasi, urutan terlama menunggu dulu, toggle tampilan **Kartu / Tabel**.
- BEM secara ketat hanya melihat berkas yang telah disetujui & ditandatangani Pembina (AB-01).

#### 6.3.4 Ruang Telaah Split-Screen `/telaah/[id]` & Dialog TTD
- **Desktop:** Split 60% kiri (`PdfViewer` dengan navigasi halaman, zoom, layar penuh, unduh, pemilih versi asli/bertanda tangan) & 40% kanan (Panel Telaah). **Mobile:** Tab *Berkas* | *Telaah*.
- **Tab Panel Kanan:** **Telaah** · **Riwayat** · **Dokumen**.
- **Alur Stepper Aksi di Tab Telaah:**
  1. **① Keputusan:** Pilih **Setujui** atau **Minta Revisi**. Jika *Minta Revisi*, kolom catatan wajib diisi (error: `"Catatan revisi wajib diisi"`). Khusus BEM & Dekanat tersedia opsi tujuan revisi: *Kembali ke tahap ini (default)* atau *Ulang dari Dosen Pembina (revisi substansial — siklus TTD baru)*. Wajib konfirmasi lewat `ConfirmDialog`.
  2. **② Tanda Tangan Digital** (aktif setelah Setujui): Tombol **Bubuhkan TTD** membuka **`SignatureDialog`**:
     - Menampilkan pratinjau kartu **Lembar Pengesahan Digital** (termasuk TTD tahap sebelumnya dalam siklus aktif), identitas penandatangan (nama, jabatan), dan QR verifikasi.
     - Jika spesimen belum ada → blok peringatan + tombol unggah/gambar spesimen langsung tanpa keluar halaman.
     - Centang persetujuan wajib → tombol **Konfirmasi & Bubuhkan TTD** → sukses menampilkan SHA-256 & tautan verifikasi.
  3. **③ Teruskan** (Pembina → **Teruskan ke BEM**; BEM → **Teruskan ke Dekanat**): aktif hanya jika TTD lengkap (AB-01/AB-02). Jika nonaktif, tampil pesan/tooltip `"Tanda tangan digital belum lengkap, proposal belum dapat diteruskan"`. Untuk Dekanat, langkah ② (TTD final) langsung mengubah status menjadi `DISETUJUI` dan mengonfirmasi slot gedung (`CONFIRMED`).

---

### 6.4 Halaman Dekanat

#### 6.4.1 Dashboard Dekanat `/dashboard`
1. **5 Kartu KPI:** Menunggu Pengesahan Proposal · LPJ/SPJ Menunggu Verifikasi · LPJ Terlambat *(merah)* · Event Bulan Ini · Organisasi Menunggu Aktivasi *(aksen)*.
2. **Visualisasi Grafik (Recharts):** Tren Pengajuan per Bulan (bar) · Komposisi Status (donut) · Penggunaan Gedung Terpadat (bar horizontal).
3. **Daftar Siap Otorisasi (5 teratas)** dengan tombol **Telaah**.
4. **Buku Registrasi Dokumen (dari Figma):** tabel dokumen bertanda tangan terbaru (kode, judul, tahap, penandatangan, waktu WIB, hash singkat + salin).
5. **Log Audit Ringkas** dengan tautan ke `/dekanat/log-aktivitas`.

#### 6.4.2 Halaman Dekanat Lainnya
| Halaman | Fitur Utama |
|---|---|
| **Semua Pengajuan** `/dekanat/pengajuan` | `DataTable` semua organisasi, filter multi-status, organisasi, rentang tanggal, pencarian, aksi Lihat & Batalkan (untuk `DISETUJUI` sebelum mulai), tombol *Ekspor tampilan ini* |
| **Verifikasi LPJ/SPJ** `/dekanat/lpj` & `[id]` | Antrean bertab (Menunggu · Revisi · Terlambat · Selesai). Layar detail split-screen dengan tab **LPJ \| SPJ** di PDF Viewer; keputusan **Setujui & Arsipkan** (`SELESAI_ARSIP`) atau **Minta Revisi** (catatan wajib) |
| **Laporan Rekapitulasi** `/dekanat/laporan` | Filter periode (preset bulan/semester/tahun), organisasi, status; ringkasan KPI & tabel pratinjau; tombol **Export PDF** & **Export Excel**; tab **Riwayat Ekspor** |
| **Master Organisasi** `/dekanat/master/organisasi` | Tab Aktif · Menunggu Aktivasi · Nonaktif; tambah/ubah lewat Sheet; tombol **Aktifkan** / **Nonaktifkan** / **Hapus** (ditolak jika masih punya pengajuan/user dengan pesan TC-25); kelola penugasan **Dosen Pembina** |
| **Master Pengguna** `/dekanat/master/pengguna` | Filter role & status; buat akun PEMBINA/BEM/DEKANAT; ubah; **Aktifkan** / **Nonaktifkan** / **Hapus** (ditolak jika masih dipakai atau akun sendiri) |
| **Master Gedung** `/dekanat/master/gedung` | Daftar gedung (kode, nama, gedung, kapasitas, booking aktif); tambah/ubah; **Nonaktifkan** / **Hapus** (ditolak jika ada booking aktif); aksi **Lihat Jadwal** & **Blokir Gedung** (dialog rentang + alasan) |
| **Kalender Gedung** `/kalender` | Dipakai semua role login. Tampilan Bulan / Minggu / Hari / Daftar / Per Gedung; filter gedung & org; legenda slot. Dekanat bisa blokir/lepas blokir langsung; ORMAWA bisa klik slot kosong → wizard terisi otomatis |
| **Periode Pengajuan** `/dekanat/periode` | Status periode saat ini, toggle pembatasan periode (`period_enforcement`), CRUD periode (nama, mulai, selesai, aktif) — memenuhi KF-18 & TC-35 |
| **Log Aktivitas & TTD** `/dekanat/log-aktivitas` | Tab **Aktivitas** & **Riwayat TTD** (baca-saja / *append-only*); filter aktor, aksi, entitas, tanggal, kode; baris bisa diperluas untuk melihat metadata & hash |
| **Pengaturan** `/dekanat/pengaturan` | Form batas ukuran berkas (maks 10 MB), batas kedaluwarsa revisi (hari), tenggat LPJ (hari), lead time pengajuan (hari), pembatasan periode |

---

### 6.5 Halaman Umum (Semua Role Login)
- **Notifikasi (`/notifikasi` & Lonceng Topbar):** Badge jumlah belum dibaca, dropdown 6 terbaru + "Tandai semua dibaca", halaman penuh bertab Semua / Belum Dibaca dikelompokkan per hari, klik membuka pengajuan terkait & menandai dibaca.
- **Profil (`/profil`):** Tab **Data Diri** (nama, no. HP, jabatan untuk lembar pengesahan), **Keamanan** (ubah password dengan password lama + logout), dan **Spesimen Tanda Tangan** (khusus Pembina/BEM/Dekanat: **Gambar di kanvas** atau **Unggah PNG ≤ 1 MB** dengan pratinjau di kartu Lembar Pengesahan).

---

## 7. Pesan Sistem Kanonis & Pola UX

### 7.1 Pesan Sistem Wajib (Sinkron Verbatim dengan Laporan 4.7.6)
Seluruh validasi frontend **dan** respons error backend wajib memakai teks berikut agar konsisten saat black-box testing (TC-01 s.d. TC-40):

| # | Situasi | Pesan Sistem Wajib | Kode Error API |
|---|---|---|---|
| 1 | Email registrasi sudah terdaftar | `Email sudah digunakan` | `EMAIL_TAKEN` |
| 2 | Email atau password salah | `Email atau password salah` | `INVALID_CREDENTIALS` |
| 3 | Akun belum terverifikasi email | `Akun belum terverifikasi. Silakan periksa email Anda` | `EMAIL_NOT_VERIFIED` |
| 4 | Akun/organisasi tidak aktif | `Akun tidak aktif. Silakan hubungi pihak Dekanat` | `ACCOUNT_INACTIVE` |
| 5 | Kolom wajib kosong | `Kolom ini wajib diisi` | `VALIDATION_ERROR` |
| 6 | Berkas bukan PDF (atau header bukan `%PDF-`) | `Berkas harus berformat PDF` | `FILE_INVALID` |
| 7 | Berkas melebihi 10 MB | `Ukuran berkas melebihi batas 10 MB` | `FILE_TOO_LARGE` |
| 8 | Revisi/penolakan tanpa catatan | `Catatan revisi wajib diisi` | `REVISION_NOTES_REQUIRED` |
| 9 | Teruskan sebelum TTD lengkap | `Tanda tangan digital belum lengkap, proposal belum dapat diteruskan` | `SIGNATURE_REQUIRED` |
| 10 | LPJ/SPJ sebelum event selesai | `LPJ/SPJ hanya dapat diajukan setelah kegiatan selesai` | `LPJ_NOT_ALLOWED_YET` |
| 11 | Mengakses halaman tanpa hak | `Anda tidak memiliki akses ke halaman ini` | `FORBIDDEN` |
| 12 | Hapus data master yang masih dipakai | `Data masih digunakan dan tidak dapat dihapus` | `DUPLICATE` / `RESOURCE_IN_USE` |
| 13 | Pengajuan di luar periode aktif | `Pengajuan di luar periode yang ditetapkan Dekanat` | `OUTSIDE_SUBMISSION_PERIOD` |
| 14 | Bentrok jadwal gedung (baru) | `Jadwal bentrok dengan kegiatan atau blokir gedung lain pada tempat dan jam yang sama` | `SCHEDULE_CONFLICT` |
| 15 | Konflik klik bersamaan (baru) | `Pengajuan ini sudah diproses atau diubah pihak lain. Silakan muat ulang` | `CONCURRENT_MODIFICATION` |

### 7.2 Pola UX Lintas Halaman
- **Loading:** Skeleton sesuai bentuk konten; spinner di dalam tombol saat mutasi.
- **Empty & Error State:** Selalu memakai komponen `EmptyState` dan `ErrorState` dengan tombol aksi jelas; error validasi 422 dipetakan langsung ke bawah kolom terkait dan fokus berpindah ke kolom pertama yang error.
- **Konkurensi (`CONCURRENT_MODIFICATION`):** Memunculkan `ConcurrencyDialog` dengan tombol **Muat Ulang Data** untuk menyegarkan `expectedVersion`.
- **Konfirmasi Aksi Kritis:** Approve, TTD, Minta Revisi, Batalkan, Nonaktifkan, dan Hapus selalu melewati `ConfirmDialog` (prinsip 4.7.1).
- **Zona Waktu:** Semua tanggal/jam tampil dalam **WIB (`Asia/Jakarta`)**, disimpan di backend sebagai UTC (`timestamptz`).
- **Aksesibilitas:** Navigasi keyboard penuh, target sentuh ≥ 44 px, status tidak hanya bergantung pada warna, menghormati `prefers-reduced-motion`.

---

## 8. Aturan Bisnis, State Machine & Anti-Bentrok Gedung

### 8.1 Alur Status (13 Status)
```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> REVIEW_PEMBINA: submit (kunci slot HOLD)
    REVIEW_PEMBINA --> REVISI_PEMBINA: minta revisi (catatan wajib)
    REVISI_PEMBINA --> REVIEW_PEMBINA: kirim ulang revisi
    REVIEW_PEMBINA --> REVIEW_BEM: approve + TTD + teruskan
    REVIEW_BEM --> REVISI_BEM: minta revisi
    REVISI_BEM --> REVIEW_BEM: kirim ulang (tahap sama)
    REVISI_BEM --> REVIEW_PEMBINA: kirim ulang (substansial, siklus baru)
    REVIEW_BEM --> REVIEW_DEKANAT: approve + TTD + teruskan
    REVIEW_DEKANAT --> REVISI_DEKANAT: minta revisi
    REVISI_DEKANAT --> REVIEW_DEKANAT: kirim ulang (tahap sama)
    REVISI_DEKANAT --> REVIEW_PEMBINA: kirim ulang (substansial, siklus baru)
    REVIEW_DEKANAT --> DISETUJUI: approve + TTD final (slot CONFIRMED)
    DISETUJUI --> PELAKSANAAN: tanggal mulai tiba
    PELAKSANAAN --> MENUNGGU_VERIFIKASI_LPJ_SPJ: kirim LPJ + SPJ (setelah selesai)
    MENUNGGU_VERIFIKASI_LPJ_SPJ --> REVISI_LPJ_SPJ: minta revisi
    REVISI_LPJ_SPJ --> MENUNGGU_VERIFIKASI_LPJ_SPJ: kirim ulang LPJ/SPJ
    MENUNGGU_VERIFIKASI_LPJ_SPJ --> SELESAI_ARSIP: approve Dekanat
    DRAFT --> DIBATALKAN: batal
    REVIEW_PEMBINA --> DIBATALKAN: batal (lepas slot)
    REVISI_PEMBINA --> DIBATALKAN: batal / kedaluwarsa (lepas slot)
    REVISI_BEM --> DIBATALKAN: batal / kedaluwarsa (lepas slot)
    REVISI_DEKANAT --> DIBATALKAN: batal / kedaluwarsa (lepas slot)
    DISETUJUI --> DIBATALKAN: batal Dekanat (lepas slot)
```

### 8.2 Ringkasan Aturan Bisnis (AB-01..AB-10 & JD-01..JD-11)
- **AB-01 & AB-02:** Proposal wajib disetujui & ditandatangani Pembina sebelum ke BEM; wajib lengkap TTD Pembina + BEM sebelum ke Dekanat.
- **AB-03:** Revisi wajib disertai catatan.
- **AB-04:** Revisi dapat diulang berkali-kali; tiap revisi menjadi versi baru (`version + 1`, `parent_document_id`).
- **AB-05 & AB-06:** LPJ & SPJ hanya dapat diajukan setelah seluruh sesi acara selesai, langsung ke Dekanat.
- **AB-07 (Revisi CH-01):** Pengajuan terbuka sepanjang tahun **kecuali** Dekanat mengaktifkan pembatasan periode.
- **AB-08:** Hanya PDF valid (`application/pdf` + magic bytes `%PDF-`), maksimal 10 MB.
- **AB-09:** TTD digital tidak dapat diubah setelah disematkan; perubahan hanya melalui versi dokumen baru. Revisi substansial menaikkan `approval_cycle`.
- **AB-10:** Setiap perubahan status wajib tercatat pada riwayat status, audit log (*append-only*), dan memicu notifikasi dalam satu transaksi.
- **JD-01 s.d. JD-11 (Anti-Bentrok Gedung):**
  - Bentrok = **gedung sama + rentang `[mulai, selesai)` overlap** (08.00–10.00 tidak bentrok dengan 10.00–12.00).
  - Slot dikunci (`HOLD`) saat `SUBMIT`, tetap terkunci selama review/revisi, berubah menjadi `CONFIRMED` saat TTD final Dekanat, dan dilepas (`RELEASED`) bila dibatalkan, kedaluwarsa revisi (default 14 hari), atau jadwal diganti.
  - Draft tidak mengunci slot, tetapi tetap menolak pemilihan slot yang sudah terkunci.
  - Event `ONLINE` tidak memerlukan gedung; `OFFLINE` dan `HYBRID` wajib memilih gedung.
  - Dilindungi **3 lapis**: (1) UI `VenueSlotPicker` memblokir pemilihan slot terisi; (2) pre-check server; (3) **PostgreSQL `btree_gist` exclusion constraint (`no_jadwal_bentrok`)** pada `venue_bookings` untuk status `HOLD`/`CONFIRMED`.
  - Klik bersamaan pada pengajuan yang sama dilindungi **optimistic locking** (`version` / `expectedVersion`).

---

## 9. Arsitektur Teknis (Frontend-First → Backend Integration)

### 9.1 Strategi Dua Fase Tanpa Refactor UI
Agar **Frontend bisa dibangun, didemokan, dan diuji lebih dulu** lalu disambungkan ke Supabase tanpa bongkar ulang komponen:

```mermaid
flowchart LR
    UI["Komponen UI (Next.js App Router + TanStack Query)"] --> SVC["Data Client Interface (src/services/*)"]
    SVC -->|"Fase 1: NEXT_PUBLIC_DATA_MODE=mock"| MOCK["Mock Adapter (localStorage + Seed 4 Role + Domain Rules)"]
    SVC -->|"Fase 2: NEXT_PUBLIC_DATA_MODE=api"| API["REST API Adapter (/api/v1/*)"]
    API --> BE["Next.js Route Handlers + Prisma + Supabase + pdf-lib"]
```

- **Aturan penting:** Logika domain murni (`src/domain/submission-machine.ts`, `schedule-rules.ts`, `guards.ts`, dan skema `src/lib/validators/*`) ditulis **sekali** dan dipakai bersama oleh **Mock Adapter (Fase 1)**, **Validasi Form FE**, dan **Backend Services (Fase 2)**.
- Dengan demikian, di Fase 1 sekalipun:
  - Anti-bentrok gedung, state machine, revisi berversi, validasi PDF magic bytes, cek hash SHA-256, notifikasi, dan audit log **sungguh-sungguh berjalan interaktif di browser**!
  - Evaluasi Prototype II dan pengujian black-box UI bisa langsung dijalankan sebelum setup Supabase.

### 9.2 Stack Teknologi
| Lapisan | Teknologi |
|---|---|
| **Framework & Bahasa** | Next.js 15 (App Router) + TypeScript `strict` |
| **Styling & UI** | Tailwind CSS, `shadcn/ui` (Radix), `lucide-react`, `sonner` (toast), `motion` (landing), `cmdk` |
| **Data & Form FE** | `@tanstack/react-query`, `@tanstack/react-table`, `nuqs`, `react-hook-form`, `zod`, `@hookform/resolvers` |
| **Widget Khusus** | `react-pdf` (PDF viewer), FullCalendar MIT + custom `VenueSlotPicker`, Recharts, `react-signature-canvas`, `date-fns` + `date-fns-tz` |
| **Backend (Fase 2)** | Next.js Route Handlers `/api/v1/*`, **Prisma ORM 6**, **Supabase** (Postgres Singapore + `btree_gist`, Auth `@supabase/ssr` cookie session, Storage private buckets + signed URL), `pdf-lib` + `qrcode` (TTD & export PDF), `exceljs` (export XLSX), Resend (email opsional), `@asteasolutions/zod-to-openapi` + Scalar (`/api/docs`) |
| **Pengujian & CI** | **Vitest** + **Testing Library**, **Playwright** + **@axe-core/playwright**, ESLint, Prettier, GitHub Actions (CI + backup `pg_dump` harian) |
| **Hosting** | Vercel (region `sin1`) + Vercel Cron harian |

### 9.3 Struktur Folder (Satu Repo Next.js Full-Stack)
```text
src/
  app/
    (public)/  page.tsx, agenda/, verifikasi/, verify/[signatureId]/
    (auth)/    login/, register/, verify-email/, lupa-password/, reset-password/
    (app)/     layout.tsx, dashboard/, kalender/, notifikasi/, profil/,
               pengajuan/ (baru, [id], [id]/edit, [id]/lpj),
               telaah/ ([id]),
               dekanat/ (pengajuan, lpj, laporan, master/*, periode, log-aktivitas, pengaturan)
    api/       (Fase 2: health, openapi.json, docs, cron/daily, v1/*)
  middleware.ts
  domain/      submission-machine.ts, schedule-rules.ts, guards.ts, errors.ts, types.ts
  lib/         validators/ (Zod), status.ts, query-keys.ts, format.ts
  services/    interface.ts, index.ts (switch mock/api), mock/ (seed & localStorage engine), api/ (fetch client)
  components/  ui/ (shadcn), layout/, shared/
  features/    landing/, auth/, dashboard/, submissions/, schedule/, review/, lpj/,
               reports/, master-data/, notifications/, profile/, verify/
  server/      (Fase 2: infra/, services/, http/, openapi/)
prisma/        (Fase 2: schema.prisma, migrations/, seed.ts, supabase-storage-setup.sql)
tests/         unit/, components/, e2e/, concurrency/
```

### 9.4 Ringkasan Kontrak Data & API (Target Fase 2 — Identik dengan Mock Fase 1)
- **15 Tabel Database:** `organizations`, `profiles`, `organization_pembina`, `venues`, `venue_bookings` *(exclusion constraint `no_jadwal_bentrok`)*, `submission_periods`, `event_submissions` *(termasuk `targetParticipants`, `version`, `approvalCycle`)*, `documents`, `reviews`, `signatures` *(append-only)*, `submission_status_histories` *(append-only)*, `notifications`, `activity_logs` *(append-only)*, `report_exports`, `app_settings`.
- **Grup Endpoint `/api/v1`:**
  - **Publik:** `GET /public/agenda`, `GET /public/stats`, `GET/POST /verify/:signatureId`, `GET /api/health`.
  - **Auth & Profil:** `POST /auth/{register,login,refresh,logout,forgot-password,reset-password}` *(login/logout menyetel & menghapus cookie `@supabase/ssr`)*, `GET/PATCH /me`, `PATCH /me/password`, `POST /me/signature-specimen/{upload-url,confirm}`.
  - **Dashboard:** `GET /dashboard/summary` *(KPI, panel perlu tindakan, badge antrean, aktivitas terbaru per role)*.
  - **Pengajuan & Dokumen:** `GET/POST /submissions` *(mendukung multi-status & `phase=PROPOSAL|LPJ`)*, `GET/PATCH/DELETE /submissions/:id`, `POST /submissions/:id/{submit,resubmit,cancel,reviews,sign,forward,lpj/submit}`, `GET /submissions/:id/{timeline,documents}`, `POST /submissions/:id/documents/{upload-url,confirm}`, `GET /documents/:id/download-url`.
  - **Jadwal & Gedung:** `GET/POST /venues`, `GET/PATCH/DELETE /venues/:id`, `GET /venues/:id/availability`, `POST/DELETE /venue-blocks`, `POST /schedules/check`, `GET /calendar`.
  - **Master, Periode, Laporan, Audit, Notif:** `/organizations*`, `/users*`, `/submission-periods*`, `/settings`, `/notifications*`, `/reports/{summary,export,exports}`, `/signatures`, `/activity-logs`, `GET /api/cron/daily`.

---

## 10. Kebutuhan Non-Fungsional

| ID | Aspek | Target Terukur | Cara Verifikasi |
|---|---|---|---|
| KNF-01 / FNF-01 | Kinerja | Respons aksi utama ≤ 3 dtk; LCP landing < 2.5 dtk, CLS < 0.1; PDF viewer & kalender dimuat *lazy* | Pengukuran waktu aksi (TC-32) & Lighthouse |
| KNF-02 / FNF-05 | Keamanan | Hash password bcrypt (Supabase Auth), cookie `httpOnly`, RBAC berlapis (middleware + server + RLS deny-all), HTTPS, tidak ada `dangerouslySetInnerHTML`, validasi server sebagai penentu | Cek DB (TC-31), uji lintas role (TC-30), review kode |
| KNF-03 | Kegunaan | Alur bertahap, pesan error persis 4.7.6, status berwarna + teks + ikon | Evaluasi prototype & UAT |
| KNF-04 / 05 | Keandalan & Ketersediaan | Uptime ≥ 99%, 24/7, error boundary, transaksi atomik, cron keep-alive Supabase | Monitoring & uji skenario error/offline |
| KNF-06 / FNF-02 | Responsif & Kompatibilitas | 360 / 768 / 1024 / 1440 px di Chrome, Firefox, Edge, Safari (desktop & mobile) | Matriks uji Playwright & manual (TC-33) |
| KNF-07 / FNF-08 | Maintainability | Modular per fitur, TS strict, ESLint/Prettier, OpenAPI otomatis, README teknis | CI hijau & review struktur kode |
| KNF-08 / 09 | Skalabilitas & Backup | Paginasi server, indeks DB, backup `pg_dump` harian (GitHub Actions) | Cek jadwal & uji restore |
| KNF-10 / 11 | Auditabilitas & Integritas TTD | Tabel log & signature *append-only* (trigger DB); SHA-256 + verifikasi publik mendeteksi perubahan 1 byte | TC-28 & TC-29 |
| KNF-12 | Batasan Berkas | PDF only (`%PDF-`), ≤ 10 MB, upload langsung via signed URL (melewati batas 4.5 MB Vercel) | TC-07 & TC-08 |
| KNF-13 / 14 | Integritas Jadwal & Konkurensi | Exclusion constraint `no_jadwal_bentrok` + optimistic locking `version` | TC-36, TC-37, TC-38 |
| FNF-04 | Aksesibilitas | WCAG 2.1 AA, Lighthouse a11y ≥ 95 | `@axe-core/playwright` |

---

## 11. Pengujian, Manajemen Bug & UAT (Selaras Bab 4.11 & Template Bab VI)

Bagian ini dirancang agar hasil pengujian dan perbaikan bug dapat langsung dipindahkan ke **Bab VI Pengujian dan Evaluasi** pada Template Laporan RPL tanpa mengubah format.

### 11.1 Strategi & Piramida Pengujian
| Level | Alat | Cakupan | Kapan Dijalankan |
|---|---|---|---|
| **1. Unit Domain** | Vitest | State machine, aturan overlap `[start, end)`, guard AB-01..AB-10, magic bytes | Setiap commit & PR (CI), target coverage `domain/` ≥ 80% |
| **2. Komponen UI** | Vitest + Testing Library | `StatusBadge`, `VenueSlotPicker`, `FileDropzone`, `StageStepper`, form validasi & pesan 4.7.6 | Fase 1 & setiap PR |
| **3. Black-Box E2E** | Playwright | Seluruh **TC-01 s.d. TC-40** di browser nyata (Fase 1 via Mock Adapter, Fase 2/3 via Supabase sungguhan) | Akhir tiap milestone & sebelum rilis |
| **4. Konkurensi & Integritas DB** | Vitest + Postgres Test DB | 20× submit paralel slot gedung sama, 2× approve paralel, trigger *append-only*, CHECK constraint | Fase 2 & Fase 3 |
| **5. Aksesibilitas & Responsif** | `@axe-core/playwright` + DevTools/Device | Viewport 360 / 768 / 1024 / 1440 px; Chrome, Firefox, Edge, Safari | Fase 1 akhir & Fase 3 |
| **6. Evaluasi Prototype & UAT** | Skenario tugas + lembar evaluasi | Perwakilan 4 aktor (atau simulasi yang dinyatakan jujur) | Setelah Fase 1 (Prototype II) & Fase 3 (MVP Final) |

### 11.2 Daftar Test Case Black-Box Lengkap (Format Tabel 14 Bab VI)
Kolom `Aktual` dan `Status` diisi **hanya setelah pengujian nyata dijalankan** (tidak boleh diisi *Pass* sebelum diuji).

| ID | Acuan KF/KNF | Tahap Uji | Skenario / Input | Ekspektasi |
|---|---|---|---|---|
| **TC-01** | KF-01 | FE + BE | Registrasi ORMAWA dengan data valid | Akun tersimpan (menunggu aktivasi), diarahkan ke info verifikasi & Login |
| **TC-02** | KF-01 | FE + BE | Registrasi dengan email sudah terdaftar atau password tidak cocok | Ditolak dengan pesan `"Email sudah digunakan"` / validasi konfirmasi |
| **TC-03** | KF-01, KF-17 | FE + BE | Login valid untuk tiap role (ORMAWA, Pembina, BEM, Dekanat) | Masuk ke `/dashboard` dengan menu & data sesuai role |
| **TC-04** | KF-01 | FE + BE | Login password salah / belum verifikasi email / akun nonaktif | Ditolak dengan pesan 4.7.6 yang tepat untuk masing-masing kondisi |
| **TC-05** | KF-02 | FE + BE | Menyimpan pengajuan yang belum lengkap sebagai draft | Draft tersimpan, status `DRAFT`, slot gedung belum dikunci |
| **TC-06** | KF-02 | FE + BE | Mengirim pengajuan dengan kolom wajib kosong | Ditolak dengan pesan `"Kolom ini wajib diisi"` di dekat kolom bermasalah |
| **TC-07** | KF-02, KNF-12, AB-08 | FE + BE | Mengunggah berkas non-PDF (termasuk `.exe`/`.jpg` di-rename `.pdf`) | Ditolak dengan pesan `"Berkas harus berformat PDF"` |
| **TC-08** | KF-02, KNF-12 | FE + BE | Mengunggah berkas PDF > 10 MB | Ditolak dengan pesan `"Ukuran berkas melebihi batas 10 MB"` |
| **TC-09** | KF-02, KF-15 | FE + BE | Mengirim pengajuan valid (form lengkap, slot kosong, PDF valid) | Status `REVIEW_PEMBINA`, slot gedung terkunci (`HOLD`), notifikasi diterima Pembina |
| **TC-10** | KF-06, AB-03 | FE + BE | Pembina memilih Minta Revisi tanpa mengisi catatan | Ditolak dengan pesan `"Catatan revisi wajib diisi"` |
| **TC-11** | KF-06, KF-15 | FE + BE | Pembina meminta revisi dengan catatan | Status `REVISI_PEMBINA`, ORMAWA menerima notifikasi & catatan, slot tetap `HOLD` |
| **TC-12** | KF-03, AB-04 | FE + BE | ORMAWA mengunggah revisi beberapa kali (v2, v3) | Tiap revisi tersimpan sebagai versi baru, riwayat versi tampil lengkap |
| **TC-13** | KF-07, AB-01 | FE + BE | Pembina mencoba meneruskan ke BEM tanpa membubuhkan TTD | Ditolak / tombol nonaktif dengan pesan `"Tanda tangan digital belum lengkap, proposal belum dapat diteruskan"` |
| **TC-14** | KF-07 | FE + BE | Pembina approve, membubuhkan TTD, lalu meneruskan ke BEM | Status `REVIEW_BEM`, PDF bertanda tangan tersimpan, notifikasi ke BEM |
| **TC-15** | KF-08, AB-01 | FE + BE | BEM membuka proposal yang belum disetujui Pembina (via daftar / URL langsung) | Tidak tampil di antrean; akses URL langsung ditolak (404/403) |
| **TC-16** | KF-09, AB-02 | FE + BE | BEM meneruskan ke Dekanat sebelum TTD Pembina & BEM lengkap | Ditolak / tombol nonaktif dengan pesan TTD belum lengkap |
| **TC-17** | KF-08, KF-09 | FE + BE | BEM approve, bubuhkan TTD, lalu teruskan ke Dekanat | Status `REVIEW_DEKANAT`, notifikasi ke Dekanat |
| **TC-18** | KF-10 | FE + BE | Dekanat approve dan bubuhkan TTD final | Status `DISETUJUI`, slot gedung `CONFIRMED`, PDF final memuat 3 TTD, notifikasi ke ORMAWA |
| **TC-19** | KF-10, AB-03 | FE + BE | Dekanat meminta revisi tanpa alasan | Ditolak dengan pesan `"Catatan revisi wajib diisi"` |
| **TC-20** | KF-05, AB-05 | FE + BE | ORMAWA mencoba mengunggah/kirim LPJ/SPJ sebelum event selesai | Ditolak dengan pesan `"LPJ/SPJ hanya dapat diajukan setelah kegiatan selesai"` |
| **TC-21** | KF-05, AB-06 | FE + BE | ORMAWA mengirim LPJ & SPJ PDF valid setelah event selesai | Status `MENUNGGU_VERIFIKASI_LPJ_SPJ`, notifikasi ke Dekanat |
| **TC-22** | KF-11 | FE + BE | Dekanat menyetujui atau meminta revisi LPJ/SPJ | Status `SELESAI_ARSIP` atau `REVISI_LPJ_SPJ`, status akhir & arsip tercatat |
| **TC-23** | KF-12 | FE + BE | Dekanat memfilter daftar pengajuan berdasarkan status & organisasi | Daftar menampilkan data sesuai filter & paginasi akurat |
| **TC-24** | KF-13 | FE + BE | Dekanat membuat laporan rekapitulasi & ekspor ke PDF dan Excel | Laporan tampil & file PDF/XLSX terunduh valid, tercatat di riwayat ekspor |
| **TC-25** | KF-14 | FE + BE | Dekanat menambah data master duplikat & mencoba menghapus data yang masih dipakai | Duplikat ditolak; hapus ditolak dengan pesan `"Data masih digunakan dan tidak dapat dihapus"` |
| **TC-26** | KF-04 | FE + BE | ORMAWA membuka detail pengajuan (status, timeline, catatan revisi) | Status, `StageStepper`, timeline kronologis, dan catatan revisi tampil lengkap |
| **TC-27** | KF-15, AB-10 | FE + BE | Setiap perubahan status pengajuan | Notifikasi muncul di lonceng & `/notifikasi` penerima yang tepat |
| **TC-28** | KF-16, KNF-10 | FE + BE | Dekanat memeriksa log setelah review & TTD; uji modifikasi log di DB | Log mencatat aktor, waktu, aksi, penandatangan, hash; UPDATE/DELETE log ditolak DB |
| **TC-29** | KNF-11, AB-09 | FE + BE | Mengubah 1 byte isi PDF bertanda tangan lalu verifikasi di `/verify/[id]` | Verifikasi menampilkan **"TIDAK COCOK — dokumen telah diubah"** |
| **TC-30** | KNF-02 | FE + BE | ORMAWA membuka `/dekanat/*`; Pembina membuka proposal org non-binaan | Ditolak dengan pesan `"Anda tidak memiliki akses ke halaman ini"` / 404 |
| **TC-31** | KNF-02 | BE | Memeriksa penyimpanan password di `auth.users` Supabase | Tersimpan sebagai hash bcrypt (bukan plaintext) |
| **TC-32** | KNF-01 | FE + BE | Mengukur waktu respons login, unggah PDF, review, dan TTD | Waktu respons ≤ 3 detik |
| **TC-33** | KNF-06 | FE | Membuka & menjalankan alur utama di Chrome, Firefox, Edge, Safari, dan viewport 360 px | Tata letak rapi tanpa overflow horizontal, semua fungsi berjalan |
| **TC-34** | KF-17 | FE + BE | Logout, ubah profil, ubah password, dan unggah spesimen TTD | Sesi berakhir saat logout; perubahan profil/password/spesimen tersimpan |
| **TC-35** | KF-18 (CH-01) | FE + BE | Mengajukan proposal di luar periode aktif yang ditetapkan Dekanat | Ditolak dengan pesan `"Pengajuan di luar periode yang ditetapkan Dekanat"` |
| **TC-36** *(baru)* | JD-01..03, KNF-13 | FE + BE | ORMAWA A submit Aula 10 Feb 08.00–12.00; ORMAWA B mencoba memilih 11.00–13.00 di Aula | Slot tampil terkunci di `VenueSlotPicker`; submit ditolak `SCHEDULE_CONFLICT`; jam 12.00–14.00 diizinkan (JD-02) |
| **TC-37** *(baru)* | JD-05, JD-07 | FE + BE | Pengajuan ORMAWA A dibatalkan (atau Dekanat blokir & lepas blokir gedung) | Slot gedung dilepas (`RELEASED`) dan langsung dapat dipilih ORMAWA lain |
| **TC-38** *(baru)* | KNF-13, KNF-14 | BE (Race) | 2 request paralel submit slot gedung sama; 2 reviewer klik Approve paralel | Tepat 1 sukses, 1 gagal (`SCHEDULE_CONFLICT` / `CONCURRENT_MODIFICATION`), tidak ada data ganda |
| **TC-39** *(baru)* | Publik | FE | Pengunjung tanpa login membuka `/`, `/agenda`, dan `/verify/[id]` | Landing page & agenda tampil cepat tanpa redirect ke login; pengguna login di `/` diarahkan ke `/dashboard` |
| **TC-40** *(baru)* | JD-05 (Cron) | BE | Revisi ORMAWA melewati batas `revision_expiry_days` lalu cron harian dijalankan | Status berubah `DIBATALKAN`, slot `HOLD` berubah `RELEASED`, ORMAWA dapat notifikasi |

### 11.3 Protokol Identifikasi, Pencatatan & Retest Bug (Template Bab VI Subbab 6.5)

#### Klasifikasi Severity & Target Perbaikan
| Severity | Kriteria | Contoh | Gate Rilis |
|---|---|---|---|
| **Critical (S1)** | Alur inti putus, celah keamanan/RBAC, kebocoran data, bentrok jadwal lolos, data korup | ORMAWA bisa akses `/dekanat/*`; 2 event bentrok di Aula lolos; TTD gagal tersimpan | **Wajib 0 sebelum rilis / UAT** |
| **High (S2)** | Fitur wajib (P0) tidak sesuai acceptance criteria tanpa workaround yang layak | PDF valid ditolak; tombol Teruskan tetap aktif sebelum TTD; export XLSX rusak | **Wajib 0 sebelum rilis / UAT** |
| **Medium (S3)** | Gangguan UX atau tampilan di layar tertentu, tapi alur tetap selesai | Modal terpotong di layar 360 px; pesan error kurang spesifik; filter tidak sinkron URL | Diselesaikan sebelum final MVP |
| **Low (S4)** | Kosmetik, typo, spasi minor | Salah ketik label, warna ikon kurang pas | Backlog polish |

#### Siklus Hidup Bug & Aturan Regression
1. **Temukan & Catat:** Setiap bug dari pengujian manual, Playwright, atau evaluasi pengguna dicatat dengan ID berurutan (`BUG-01`, `BUG-02`, …) dan ditautkan ke ID Test Case (`TC-xx`) atau Evaluasi (`EV-xx`).
2. **Reproduksi:** Sertakan langkah reproduksi, role akun, browser/viewport, hasil aktual vs ekspektasi, dan tangkapan layar/log error.
3. **Perbaiki:** Developer memperbaiki akar penyebab (bukan tambalan gejala).
4. **Tambah Regression Test:** Untuk setiap bug S1/S2, wajib ditambahkan tes otomatis (Vitest atau Playwright) agar bug tidak kambuh.
5. **Retest & Tutup:** Penguji (PIC QA: Elda) menjalankan ulang TC terkait; status `Closed` hanya diberikan bila retest **Pass**.

#### Format Pencatatan Bug (Siap Tempel ke Tabel 15 Bab 6.5 Laporan)
| ID Bug / TC | Severity | Modul | Temuan | Perbaikan | Hasil Retest |
|---|---|---|---|---|---|
| `BUG-01 / TC-xx` | S1–S4 | *(mis. Wizard / Slot Picker)* | *(Diisi dari temuan nyata saat pengujian)* | *(Tindakan perbaikan nyata)* | *(Pass / Fail + tanggal)* |

#### Pre-Launch Bug Hunt Checklist (Area Rawan Wajib Dicek)
- [ ] **Timezone WIB vs UTC:** Event jam 00.30 WIB tidak bergeser tanggal saat disimpan/ditampilkan di kalender.
- [ ] **Batas Interval `[start, end)`:** Acara 08.00–10.00 dan 10.00–12.00 di gedung sama **tidak** dianggap bentrok.
- [ ] **Upload File > 4.5 MB:** Upload PDF 8–9 MB ke Vercel berhasil via signed URL (tidak kena limit 4.5 MB serverless body).
- [ ] **Fake PDF & File Rusak:** File `.png`/`.exe` yang di-rename `.pdf` dan PDF terenkripsi ditolak dengan pesan tepat.
- [ ] **Optimistic Locking & Double Click:** Klik cepat 2× pada Submit / Approve / Sign tidak membuat record ganda.
- [ ] **Isolasi RBAC:** Pembina A tidak dapat mengintip detail/dokumen organisasi binaan Pembina B lewat manipulasi URL.
- [ ] **Sticky Bar & Modal di Mobile 360 px:** `SignatureDialog`, `VenueSlotPicker`, dan `PdfViewer` tetap bisa di-scroll & tombol konfirmasi terjangkau.
- [ ] **Integritas TTD saat Revisi:** Revisi `SAME_STAGE` mempertahankan TTD tahap sebelumnya dengan keterangan versi; revisi `PEMBINA` mereset siklus sehingga BEM tidak bisa meneruskan memakai TTD siklus lama.

### 11.4 Protokol Evaluasi Prototype & UAT (Bab 4.10 & Bab 6.6)
- **Siklus 1 (Prototype I):** Mockup Figma (sudah/sedang berjalan).
- **Siklus 2 (Prototype II — setelah Fase 1 FE selesai):** Demo web interaktif (Mock Adapter) ke perwakilan ORMAWA, Dosen Pembina, BEM, dan Dekanat menggunakan skenario tugas nyata. Semua masukan dicatat pada Tabel `EV-01..` (Bab 4.10.2).
- **UAT Akhir (setelah Fase 2 & 3 selesai):** Pengujian end-to-end dengan backend Supabase sungguhan di URL preview/production Vercel.
- **Aturan Kejujuran Akademik (sesuai Bab 1.3 & Template):** Jika evaluasi atau UAT dilakukan berupa simulasi antar-mahasiswa/tim karena keterbatasan akses narasumber, hal tersebut **wajib dinyatakan jelas sebagai simulasi UAT** dan tidak diklaim sebagai UAT nyata.

### 11.5 Matriks Keterlacakan Lengkap (Bab 4.9 & Tabel 16 Bab 6.7)
| ID Kebutuhan | Use Case | Halaman Frontend | Endpoint Backend | Test Case |
|---|---|---|---|---|
| **KF-01** | UC-01, UC-02 | `/register`, `/login` | `/auth/register`, `/auth/login` | TC-01..TC-04 |
| **KF-02** | UC-03 | `/pengajuan/baru` | `POST /submissions`, `/documents/*`, `/submit` | TC-05..TC-09 |
| **KF-03** | UC-03 | `/pengajuan/[id]/edit`, `/pengajuan/[id]` | `PATCH /submissions/:id`, `/resubmit` | TC-12 |
| **KF-04** | UC-05 | `/dashboard` (ORMAWA), `/pengajuan`, `/pengajuan/[id]` | `GET /submissions`, `/timeline` | TC-26 |
| **KF-05** | UC-04 | `/pengajuan/[id]/lpj` | `/documents/*`, `POST /lpj/submit` | TC-20, TC-21 |
| **KF-06** | UC-06 | `/dashboard` (Pembina), `/telaah`, `/telaah/[id]` | `GET /submissions?queue=true`, `POST /reviews` | TC-10, TC-11 |
| **KF-07** | UC-06, 08, 09 | `/telaah/[id]` (`SignatureDialog`) | `POST /sign`, `POST /forward` | TC-13, TC-14 |
| **KF-08** | UC-07 | `/dashboard` (BEM), `/telaah`, `/telaah/[id]` | `GET /submissions`, `POST /reviews`, `/sign` | TC-15, TC-17 |
| **KF-09** | UC-10 | `/telaah/[id]` | `POST /forward` | TC-16, TC-17 |
| **KF-10** | UC-11, UC-08 | `/dashboard` (Dekanat), `/telaah/[id]` | `POST /reviews`, `POST /sign` | TC-18, TC-19 |
| **KF-11** | UC-12 | `/dekanat/lpj`, `/dekanat/lpj/[id]` | `POST /reviews` (tahap LPJ) | TC-22 |
| **KF-12** | *(Monitor)* | `/dekanat/pengajuan` | `GET /submissions` | TC-23 |
| **KF-13** | UC-13 | `/dekanat/laporan` | `/reports/summary`, `/reports/export` | TC-24 |
| **KF-14** | UC-14 | `/dekanat/master/{organisasi,pengguna,gedung}` | `/organizations*`, `/users*`, `/venues*` | TC-25 |
| **KF-15** | *(Otomatis)* | Lonceng Topbar, `/notifikasi` | `/notifications*` | TC-09, 11, 27 |
| **KF-16** | *(Otomatis)* | `/dekanat/log-aktivitas`, Buku Registrasi | `/activity-logs`, `/signatures` | TC-28 |
| **KF-17** | UC-02 | `/login`, `/profil` | `/auth/logout`, `/me*` | TC-03, TC-34 |
| **KF-18** *(CH-01)* | Kelola Jadwal | `/dekanat/periode`, `/kalender` | `/submission-periods*`, `/settings` | TC-35 |
| **JD-01..11** | Penjadwalan | `VenueSlotPicker`, `/kalender`, `/dekanat/master/gedung` | `/schedules/check`, `/venues/:id/availability`, `/venue-blocks` | TC-36, 37, 38, 40 |
| **Publik & Verifikasi** | Verifikasi TTD | `/`, `/agenda`, `/verifikasi`, `/verify/[id]` | `/public/*`, `/verify/:signatureId` | TC-29, TC-39 |
| **KNF-01, 02, 06** | Kualitas | Seluruh aplikasi | Seluruh API & Auth | TC-30..TC-33 |

---

## 12. Roadmap & Milestone (Frontend-First)

| Fase | Milestone | Isi Pekerjaan | Kriteria Selesai (DoD) |
|---|---|---|---|
| **Fase 1 (FE-First)** | **FE-0: Fondasi** | Setup repo Next.js + TS strict + Tailwind + shadcn/ui + font + Design System + `domain/` murni + `validators/` Zod + `services/mock` (seed 4 role + localStorage) + App Shell + middleware | Repo jalan di lokal & deploy preview Vercel; bisa pindah role demo |
| | **FE-1: Publik & Auth** | Landing page `/` (12 section), `/agenda`, `/verifikasi`, `/verify/[id]`, `/login`, `/register`, `/verify-email`, `/lupa-password`, `/reset-password` | TC-01..04, TC-29, TC-39 lulus di mode mock |
| | **FE-2: ORMAWA & Anti-Bentrok** | Dashboard ORMAWA, `/pengajuan`, Wizard 4 langkah + **`VenueSlotPicker`**, `/pengajuan/[id]`, `/pengajuan/[id]/edit`, `/pengajuan/[id]/lpj` | TC-05..09, 12, 20, 21, 26, 36 lulus di mode mock |
| | **FE-3: Reviewer & TTD** | Dashboard Pembina & BEM, `/telaah`, `/telaah/[id]` (PDF Viewer + Stepper + `SignatureDialog`), `/profil` (+ kanvas spesimen TTD), `/notifikasi` | TC-10, 11, 13..19, 27, 34 lulus di mode mock |
| | **FE-4: Dekanat & Kalender** | Dashboard Dekanat (+ grafik + Buku Registrasi), `/dekanat/pengajuan`, `/dekanat/lpj`, `/dekanat/laporan`, Master Data (Org/User/Gedung + Blokir), `/kalender`, `/dekanat/periode`, `/dekanat/log-aktivitas`, `/dekanat/pengaturan` | TC-22..25, 28, 35, 37 lulus di mode mock |
| | **— Evaluasi Prototype II** | Demo web FE-First ke perwakilan 4 aktor; catat temuan `EV-01..` & perbaiki UI | Catatan evaluasi 4.10.2 terisi |
| **Fase 2 (Backend)** | **BE-1: DB & Auth** | Prisma schema 15 tabel, migrasi SQL (`btree_gist` `no_jadwal_bentrok`, CHECK, trigger *append-only*, RLS), Storage private buckets, seed Supabase, Auth cookie session | `prisma migrate deploy` & seed bersih di Supabase Singapore |
| | **BE-2: Core APIs** | Seluruh Route Handlers `/api/v1/*` (termasuk `/dashboard/summary`, `/public/*`, signed URL upload, `pdf-lib` + QR TTD, export PDF/XLSX, Cron harian, OpenAPI + Scalar) | Semua unit test + integration test lulus |
| | **BE-3: Switch FE → Real API** | Ganti `NEXT_PUBLIC_DATA_MODE=api`; verifikasi end-to-end semua halaman melawan Supabase sungguhan; sembunyikan *Demo Role Switcher* di production | Semua alur berjalan penuh ke Supabase & Vercel |
| **Fase 3 (QA & UAT)** | **QA-1: Testing & Bug-Fix** | Jalankan Playwright **TC-01..TC-40**, concurrency test DB (`TC-38`), axe-core, uji browser/360 px (`TC-33`); catat & tutup semua bug S1/S2 di Tabel 15 | 0 bug Critical/High; 100% P0 Pass; regression test terpasang |
| | **QA-2: UAT & Rilis** | UAT (atau simulasi UAT yang dinyatakan jujur), backup `pg_dump` aktif, isi bukti Bab V–VII Laporan | Aplikasi live di Vercel; siap presentasi & pengumpulan laporan |

### Environment Variables (Disiapkan untuk Fase 2)
`NEXT_PUBLIC_DATA_MODE` (`mock` di Fase 1, `api` di Fase 2) · `NEXT_PUBLIC_SUPABASE_URL` · `NEXT_PUBLIC_SUPABASE_ANON_KEY` · `SUPABASE_SERVICE_ROLE_KEY` · `DATABASE_URL` (pooler 6543) · `DIRECT_URL` (5432) · `APP_URL` · `CRON_SECRET` · `RESEND_API_KEY` (opsional) · `APP_TIMEZONE=Asia/Jakarta`.

---

## 13. Pertanyaan Terbuka (Sebelum Coding Dimulai)

| # | Pertanyaan | Default yang Dipakai Jika Belum Ada Perubahan |
|---|---|---|
| Q1 | Nama produk tetap **SiPENA** atau pakai nama lain dari kelompok? | **SiPENA** (mudah diganti lewat 1 file konfigurasi) |
| Q2 | Apakah ada elemen khusus di frame Figma node `57:5718` yang belum tercantum di 4.7.7? | Mengikuti 4.7.3–4.7.7 + desain modern di PRD ini; bisa disesuaikan setelah Figma dibuka/dikirim screenshot |
| Q3 | Kontak resmi Dekanat untuk footer landing & FAQ | Placeholder `kemahasiswaan@ilkom.unsri.ac.id` |
| Q4 | Saat Fase 1 (FE-First) didemo di Vercel untuk evaluasi Prototype II, boleh ada tombol **"Masuk Cepat (Akun Demo 4 Role)"** di halaman Login? | **Ya** (hanya aktif saat `NEXT_PUBLIC_DATA_MODE=mock`, otomatis hilang saat mode `api`/production) |
