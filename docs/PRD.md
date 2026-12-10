# Product Requirements Document (PRD) v5.0: SiPENA

**Sistem Pemberkasan dan Penjadwalan Event ORMAWA/UKM, Fakultas Ilmu Komputer, Universitas Sriwijaya**

| Atribut | Keterangan |
|---|---|
| Versi Dokumen | 5.0 (Production Release, Fullstack Live) |
| Tim Penyusun | Kelompok 3 SIREG 3C: Adelia Innaa Pertiwi, Allysa Aqilah Putri, Davin Gabriel Jonathan, Elda Mutiara, Muhammad Ihsan Hanif |
| Dosen Pengampu | Gabriel Ekoputra Hartono Cahyadi, M.Kom. |
| Sumber Acuan | Laporan Proyek RPL Bab 1 sampai 4 (termasuk 4.7 sampai 4.11), Template Laporan RPL, Acuan Figma "RPL Kelompok 3", dan keputusan desain tim |
| Arsitektur | Next.js 15 App Router (TypeScript), Prisma ORM 6, Supabase (PostgreSQL 17, Auth SSR, Storage private bucket), Vercel |
| URL Production | https://sipena-project-rpl.vercel.app |
| Status | Implementasi fullstack selesai dan aktif di production |

---

## 1. Ringkasan Produk

**SiPENA** adalah aplikasi web untuk mengelola pemberkasan proposal kegiatan, peminjaman ruangan anti-bentrok, pengesahan tanda tangan digital berbasis QR secara berjenjang, pelaporan LPJ/SPJ, dan publikasi jadwal serta poster event ORMAWA/UKM di Fakultas Ilmu Komputer Universitas Sriwijaya.

Aplikasi dibagi menjadi dua area utama:

1. **Situs Publik (tanpa login):** Beranda dengan sorotan event aktif dan daftar kegiatan terpublikasi (`/`), jadwal agenda penuh (`/agenda`), galeri poster kegiatan (`/poster`), serta portal verifikasi keaslian dokumen QR/SHA-256 (`/verifikasi` dan `/verify/[signatureId]`).
2. **Portal Kerja Internal (login, RBAC 4 peran):** Pengajuan proposal beserta penguncian slot ruangan anti-bentrok, telaah dan pengesahan berjenjang (Dosen Pembina -> BEM -> Dekanat) dengan stempel QR digital, mekanisme revisi berversi, pelaporan dan verifikasi LPJ/SPJ langsung ke Dekanat, manajemen master data, log audit, dan ekspor laporan.

### 1.1 Masalah yang Diselesaikan (M-01 s.d. M-08)

- **M-01:** Pengajuan dan tanda tangan tatap muka di Kampus Bukit sering bentrok dengan jadwal kuliah.
- **M-02:** Revisi dokumen mengharuskan cetak ulang dan menemui Pembina, BEM, serta Dekanat secara berulang.
- **M-03:** Berkas fisik rentan hilang, rusak, atau tercecer.
- **M-04:** Status pengajuan tidak transparan sehingga pengurus harus menanyakan progres secara manual.
- **M-05:** Riwayat versi berkas dan catatan revisi tidak terdokumentasi di satu tempat.
- **M-06:** Dekanat kesulitan menyusun rekapitulasi kegiatan ORMAWA/UKM per periode.
- **M-07:** Urutan verifikasi (Pembina -> BEM -> Dekanat) berisiko terlewati sebelum tanda tangan lengkap.
- **M-08:** LPJ/SPJ sering terlambat dikumpulkan dan tidak terikat dengan data pengajuan proposalnya.
- **Tambahan Tim:** Bentrok jadwal pemakaian gedung dan ruangan antar-ORMAWA pada tanggal dan jam yang sama.

### 1.2 Tujuan & Indikator Keberhasilan

| Kode | Tujuan | Indikator Terukur |
|---|---|---|
| G1 | Pengajuan proposal dan LPJ/SPJ daring yang valid | Wizard selesai dalam <= 10 menit; validasi menolak berkas non-PDF, ukuran > 10 MB, dan kolom wajib kosong dengan pesan kanonis 4.7.6 |
| G2 | Alur verifikasi berjenjang dan revisi berulang | Transisi status berjalan ketat; penerusan ke BEM wajib TTD Pembina (AB-01), ke Dekanat wajib TTD Pembina + BEM (AB-02), dan revisi wajib catatan (AB-03) |
| G3 | Anti-bentrok ruangan dan keamanan konkurensi | Slot dikunci (`HOLD`) sejak submit; slot terisi diblokir di UI dan ditolak exclusion constraint PostgreSQL (`venue_slots_no_overlap`); 0 persetujuan ganda |
| G4 | Stempel QR digital, notifikasi, audit, dan rekap | QR verifikasi + hash SHA-256 dapat dicek publik secara lokal via Web Crypto API; notifikasi dan log audit append-only tercatat otomatis; rekap dapat diekspor ke CSV |
| G5 | Antarmuka bersih, responsif, dan aman | Tampil rapi dari mobile (360 px) sampai desktop (1440 px), tanpa mode demo/mock di production, RBAC fail-closed pada middleware dan API |
| G6 | Terdokumentasi untuk Laporan RPL | Test case TC-01 s.d. TC-40 dan temuan QA terdokumentasi rapi di [QA_BUG_AUDIT_REPORT.md](./QA_BUG_AUDIT_REPORT.md) |

---

## 2. Pengguna & Peran (RBAC)

Kebijakan akses portal internal bersifat **tertutup (closed institutional access)**: tidak ada pendaftaran mandiri terbuka di publik. Akun pengurus ORMAWA dibatasi maksimal **5 akun per organisasi per periode** dan diterbitkan serta dirotasi setiap tahun oleh Superadmin Kampus (Dekanat).

| Peran | Kode | Cara Mendapat Akun | Hak Akses & Isolasi Data |
|---|---|---|---|
| Pengunjung Publik | `GUEST` | Tanpa akun | Beranda, agenda terpublikasi, galeri poster, verifikasi dokumen QR/SHA-256, halaman informasi aktivasi akun |
| Organisasi / UKM | `ORMAWA` | Dibuat Dekanat (maks. 5 akun/organisasi) | Terisolasi hanya pada data organisasinya: buat/ubah draft, pilih slot ruangan, kirim proposal, unggah revisi, kirim LPJ/SPJ, pantau timeline |
| Dosen Pembina | `PEMBINA` | Dibuat Dekanat | Pengajuan dari organisasi binaan: telaah tahap 1, minta revisi atau bubuhkan stempel QR dan teruskan ke BEM |
| Ketua BEM | `BEM` | Dibuat Dekanat | Pengajuan yang telah disetujui dan ditandatangani Pembina (`>= REVIEW_BEM`): telaah tahap 2, minta revisi atau bubuhkan stempel QR ke Dekanat |
| Dekanat (Superadmin) | `DEKANAT` | Akun inti kampus | Akses penuh: pengesahan final + konfirmasi slot (`CONFIRMED`), verifikasi LPJ/SPJ & arsip, monitoring lintas ORMAWA, blokir ruangan, master organisasi/pengguna/gedung, periode, pengaturan, log audit, dan ekspor laporan |

---

## 3. Ruang Lingkup & Keputusan Telaah Figma (CH-01 s.d. CH-07)

### 3.1 Dalam Ruang Lingkup (In Scope)

- Portal publik tanpa login: Beranda (tentang SiPENA, sorotan agenda interaktif, daftar event terpublikasi, galeri poster, FAQ), halaman Agenda penuh (`/agenda`), halaman Poster penuh (`/poster`), dan portal Verifikasi Dokumen (`/verifikasi`, `/verify/[signatureId]`).
- Portal internal berbasis peran untuk 4 aktor (`ORMAWA`, `PEMBINA`, `BEM`, `DEKANAT`) dengan 12 tabel PostgreSQL, 22 Route Handlers, autentikasi cookie HTTP-only Supabase Auth, dan penyimpanan PDF pada bucket private Supabase Storage.
- Mekanisme anti-bentrok ruangan 3 lapis (`VenueSlotPicker`, validasi server, dan PostgreSQL `btree_gist` exclusion constraint).
- Pengesahan digital berbasis stempel QR terverifikasi + hash SHA-256 + pengecekan integritas file PDF di sisi browser.

### 3.2 Penyesuaian & Batasan (CH-01 s.d. CH-07)

| ID | Elemen Acuan | Keputusan Implementasi |
|---|---|---|
| CH-01 | Periode pengajuan (AB-07) | Masuk MVP (KF-18): Dekanat mengatur periode akademik aktif dan toggle pembatasan periode. Jika nonaktif, pengajuan terbuka sepanjang tahun; jika aktif, pengajuan di luar jadwal ditolak |
| CH-02 | Kalkulasi RAB, BOPTN, lampiran Excel | Out of Scope. RAB berada di dalam berkas PDF proposal; unggahan ketat hanya PDF (KNF-12) |
| CH-03 | Aktor Verifikator Sarpras / PPT | Tidak menggunakan aktor Sarpras terpisah. Penguncian jadwal gedung anti-bentrok tetap masuk MVP dan dikelola langsung oleh Dekanat melalui Master Gedung dan Kalender Blokir |
| CH-04 | Integrasi e-Sign tersertifikasi BSrE BSSN | Out of Scope. Menggunakan stempel QR digital terverifikasi, kode penanda tangan, dan hash SHA-256 yang dapat diverifikasi publik |
| CH-05 | Tolak Final, Batalkan Pengajuan, Batch Otorisasi | Batalkan Pengajuan (`DIBATALKAN`) masuk MVP sekaligus melepas slot gedung (`RELEASED`). Tolak final dan batch otorisasi tidak masuk MVP |
| CH-06 | Rubrik telaah substantif terstruktur | Diganti kolom catatan telaah bebas yang wajib diisi saat meminta revisi (AB-03) |
| CH-07 | Penyeragaman istilah & tahun akademik | Menggunakan istilah Organisasi/UKM, Dosen Pembina, BEM, dan Dekanat dengan periode data Tahun Akademik 2026/2027 |
| Privasi Akun | Registrasi mandiri ORMAWA | Ditutup untuk publik dan diganti pengelolaan akun terpusat oleh Superadmin Dekanat (maksimal 5 pengurus per ORMAWA per periode); rute `/register` menampilkan informasi resmi prosedur aktivasi |

---

## 4. Sistem Desain & Identitas Visual

Karakter visual dirancang bersih, akademik, dan fokus pada keterbacaan data tanpa ornamen berlebihan:

- **Warna Utama:** Navy kampus `#1E3A8A` (aksi utama, navigasi aktif), latar kanvas `#F8FAFC`, permukaan kartu putih `#FFFFFF`, teks utama `#0F172A`, teks sekunder `#64748B`.
- **Warna Semantik:** Hijau emerald (disetujui, berlangsung, asli), amber (revisi, slot `HOLD`), merah (error, bentrok, dibatalkan), biru langit (sedang ditelaah), violet (menunggu pengesahan final Dekanat).
- **Tipografi:** `Plus Jakarta Sans` untuk antarmuka dan `JetBrains Mono` untuk nomor berkas (`EVT-2026-xxxx`), hash SHA-256, dan UUID tanda tangan.
- **Prinsip Tampilan:** Border tipis dan soft-tinted badge tanpa garis berat, animasi transisi ringan yang menghormati `prefers-reduced-motion`, dan konsistensi rasio poster 3:4 (`864x1152`).

### 4.1 Tabel Status Pengajuan (13 Status Kanonis)

| Status API | Label UI | Nada Warna | Ikon |
|---|---|---|---|
| `DRAFT` | Draft | Slate | `FileEdit` |
| `REVIEW_PEMBINA` | Ditelaah Dosen Pembina | Sky | `Clock` |
| `REVISI_PEMBINA` | Revisi dari Pembina | Amber | `RotateCcw` |
| `REVIEW_BEM` | Ditelaah BEM | Sky | `Clock` |
| `REVISI_BEM` | Revisi dari BEM | Amber | `RotateCcw` |
| `REVIEW_DEKANAT` | Menunggu Pengesahan Dekanat | Violet | `Stamp` |
| `REVISI_DEKANAT` | Revisi dari Dekanat | Amber | `RotateCcw` |
| `DISETUJUI` | Disetujui | Emerald | `CheckCircle2` |
| `PELAKSANAAN` | Sedang Berlangsung | Navy | `Flag` |
| `MENUNGGU_VERIFIKASI_LPJ_SPJ` | LPJ/SPJ Diverifikasi | Sky | `FolderCheck` |
| `REVISI_LPJ_SPJ` | Revisi LPJ/SPJ | Amber | `RotateCcw` |
| `SELESAI_ARSIP` | Selesai & Diarsipkan | Emerald | `Archive` |
| `DIBATALKAN` | Dibatalkan | Red | `XCircle` |

---

## 5. Arsitektur Informasi & Proteksi Rute

### 5.1 Peta Rute Aplikasi

```mermaid
flowchart TD
    PUB["Situs Publik"] --> P1["/ Beranda"]
    PUB --> P2["/agenda Jadwal Agenda Penuh"]
    PUB --> P3["/poster Galeri Poster Event"]
    PUB --> P4["/verifikasi & /verify/[signatureId]"]
    PUB --> P5["/login · /register · /lupa-password · /reset-password"]

    APP["Portal Internal (Login)"] --> A1["/dashboard (Adaptif 4 Peran)"]
    APP --> A2["/kalender Kalender & Blokir Gedung"]
    APP --> A3["/notifikasi Pusat Notifikasi"]
    APP --> A4["/profil Profil & Stempel QR"]

    APP --> OR["Area ORMAWA"]
    OR --> OR1["/pengajuan Daftar Pengajuan"]
    OR --> OR2["/pengajuan/baru Wizard 4 Langkah"]
    OR --> OR3["/pengajuan/[id] Detail & Timeline"]
    OR --> OR4["/pengajuan/[id]/edit Ubah Draft / Revisi"]
    OR --> OR5["/pengajuan/[id]/lpj Unggah LPJ & SPJ"]

    APP --> RV["Area Reviewer (Pembina, BEM, Dekanat)"]
    RV --> RV1["/telaah Antrean Telaah / Pengesahan"]
    RV --> RV2["/telaah/[id] Ruang Telaah PDF & Stempel QR"]

    APP --> DK["Area Dekanat (Superadmin)"]
    DK --> DK1["/dekanat/pengajuan Semua Pengajuan"]
    DK --> DK2["/dekanat/lpj & /dekanat/lpj/[id]"]
    DK --> DK3["/dekanat/laporan Rekap & Ekspor CSV"]
    DK --> DK4["/dekanat/master/organisasi · pengguna · gedung"]
    DK --> DK5["/dekanat/periode Periode Pengajuan"]
    DK --> DK6["/dekanat/log-aktivitas Log Audit & TTD"]
    DK --> DK7["/dekanat/pengaturan Pengaturan Sistem"]
```

### 5.2 Aturan Proteksi Rute (`src/middleware.ts` & AppShell)

| Pola Rute | Akses Diizinkan | Perilaku Jika Tidak Berhak |
|---|---|---|
| `/`, `/agenda`, `/poster`, `/verifikasi`, `/verify/*` | Publik (semua pengunjung) | Terbuka baca-saja |
| `/login`, `/register`, `/lupa-password`, `/reset-password` | Belum login | Redirect ke `/dashboard` jika sudah login |
| `/dashboard`, `/kalender`, `/notifikasi`, `/profil` | Semua peran terautentikasi | Redirect ke `/login?next=<path>` |
| `/pengajuan`, `/pengajuan/baru`, `/pengajuan/[id]/edit`, `/pengajuan/[id]/lpj` | Hanya `ORMAWA` | Halaman 403 (`Anda tidak memiliki akses ke halaman ini`) |
| `/pengajuan/[id]` | `ORMAWA` (milik sendiri), `PEMBINA`, `BEM`, `DEKANAT` | 403 / 404 sesuai isolasi data API |
| `/telaah`, `/telaah/[id]` | `PEMBINA`, `BEM`, `DEKANAT` | Halaman 403 |
| `/dekanat/*` | Hanya `DEKANAT` | Halaman 403 (middleware + API guard) |

---

## 6. Spesifikasi Fungsional per Area

### 6.1 Situs Publik
- **Beranda (`/`):** Hero pengenalan SiPENA beserta sorotan interaktif event aktif/akan datang (poster rasio 3:4 berganti otomatis tiap 5,5 detik, jeda saat di-hover, klik membuka rincian), daftar event terpublikasi dalam grid 2 kolom (diurutkan Berlangsung -> Akan Datang -> Selesai) dengan filter fase/ORMAWA/lokasi/pencarian, cuplikan galeri poster, dan FAQ 2 kolom.
- **Agenda (`/agenda`) & Poster (`/poster`):** Halaman khusus daftar agenda dan galeri poster penuh dengan modal rincian waktu, lokasi, penyelenggara, serta susunan acara (rundown).
- **Verifikasi Dokumen (`/verifikasi` & `/verify/[signatureId]`):** Pencarian UUID tanda tangan atau penempelan URL QR, menampilkan metadata kegiatan, rantai tanda tangan berjenjang, dan alat uji integritas PDF lokal menggunakan Web Crypto API (SHA-256).

### 6.2 Modul Organisasi / UKM (`ORMAWA`)
- **Dashboard:** Ringkasan KPI (total, diproses, revisi, LPJ aktif), peringatan revisi atau LPJ terlambat, daftar pengajuan terbaru beserta mini stepper, dan slot gedung terkunci terdekat.
- **Wizard Pengajuan (`/pengajuan/baru` & `/pengajuan/[id]/edit`):** 4 langkah (Informasi Dasar, Jadwal & Slot Gedung Anti-Bentrok, Unggah Proposal PDF, Konfirmasi & Kirim). Mendukung simpan draft (`DRAFT`) tanpa mengunci gedung dan submit resmi yang langsung mengunci slot (`HOLD`).
- **Detail Pengajuan (`/pengajuan/[id]`):** Stepper tahap lengkap, daftar versi PDF dengan unduhan signed URL aman, timeline kronologis, dan aksi pembatalan yang melepas slot (`RELEASED`).
- **Pelaporan LPJ/SPJ (`/pengajuan/[id]/lpj`):** Terbuka setelah kegiatan selesai, mewajibkan berkas PDF LPJ dan SPJ, lalu dikirim langsung ke antrean verifikasi Dekanat.

### 6.3 Modul Penelaah (`PEMBINA`, `BEM`, `DEKANAT`)
- **Dashboard Pembina & BEM:** KPI antrean aktif, daftar prioritas telaah, riwayat berkas bertanda tangan, dan daftar organisasi binaan (khusus Pembina).
- **Antrean & Ruang Telaah (`/telaah`, `/telaah/[id]`):** Pratinjau dokumen PDF berdampingan dengan panel keputusan, stempel QR digital (dengan preferensi warna QR dan kode penanda tangan dari `/profil`), catatan telaah, serta perlindungan optimistic locking (`version`).

### 6.4 Modul Dekanat / Superadmin (`DEKANAT`)
- **Dashboard Eksekutif:** KPI otorisasi final, verifikasi LPJ, total event, gedung aktif, 3 grafik Recharts langsung dari database (tren bulanan, distribusi status, okupansi ruangan), buku registrasi pengesahan SHA-256, dan log aktivitas ringkas.
- **Pengelolaan Lengkap:** Semua Pengajuan (`/dekanat/pengajuan`), Verifikasi LPJ/SPJ (`/dekanat/lpj`), Laporan Rekapitulasi & Ekspor CSV (`/dekanat/laporan`), Master Organisasi, Pengguna (termasuk sinkronisasi Supabase Auth & kuota maks. 5 akun/ORMAWA), Master Gedung, Kalender & Blokir Ruangan (`/kalender`), Periode Pengajuan (`/dekanat/periode`), Log Aktivitas & TTD (`/dekanat/log-aktivitas`), serta Pengaturan Sistem (`/dekanat/pengaturan`).

---

## 7. Pesan Sistem Kanonis (Acuan Laporan 4.7.6)

Semua validasi frontend dan respons error backend memakai teks baku berikut (`src/lib/status.ts`):

| # | Kondisi | Pesan Sistem Wajib |
|---|---|---|
| 1 | Email sudah terdaftar | `Email sudah digunakan` |
| 2 | Email atau kata sandi salah | `Email atau password salah` |
| 3 | Email belum diverifikasi | `Akun belum terverifikasi. Silakan periksa email Anda` |
| 4 | Akun/organisasi tidak aktif | `Akun tidak aktif. Silakan hubungi pihak Dekanat` |
| 5 | Kolom wajib kosong | `Kolom ini wajib diisi` |
| 6 | Berkas bukan PDF atau magic byte bukan `%PDF-` | `Berkas harus berformat PDF` |
| 7 | Ukuran berkas melebihi 10 MB | `Ukuran berkas melebihi batas 10 MB` |
| 8 | Permintaan revisi tanpa catatan | `Catatan revisi wajib diisi` |
| 9 | Penerusan sebelum TTD lengkap | `Tanda tangan digital belum lengkap, proposal belum dapat diteruskan` |
| 10 | Pengajuan LPJ/SPJ sebelum event selesai | `LPJ/SPJ hanya dapat diajukan setelah kegiatan selesai` |
| 11 | Akses rute tanpa hak | `Anda tidak memiliki akses ke halaman ini` |
| 12 | Hapus data master yang masih dipakai | `Data masih digunakan dan tidak dapat dihapus` |
| 13 | Pengajuan di luar periode aktif | `Pengajuan di luar periode yang ditetapkan Dekanat` |
| 14 | Bentrok jadwal gedung | `Jadwal bentrok dengan kegiatan atau blokir gedung lain pada tempat dan jam yang sama` |
| 15 | Konflik modifikasi bersamaan | `Pengajuan ini sudah diproses atau diubah pihak lain. Silakan muat ulang` |

---

## 8. Aturan Bisnis, State Machine & Anti-Bentrok

### 8.1 Diagram Transisi Status

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> REVIEW_PEMBINA: submit (kunci slot HOLD)
    REVIEW_PEMBINA --> REVISI_PEMBINA: minta revisi (catatan wajib)
    REVISI_PEMBINA --> REVIEW_PEMBINA: kirim ulang revisi
    REVIEW_PEMBINA --> REVIEW_BEM: setujui + TTD QR
    REVIEW_BEM --> REVISI_BEM: minta revisi
    REVISI_BEM --> REVIEW_BEM: kirim ulang revisi
    REVIEW_BEM --> REVIEW_DEKANAT: setujui + TTD QR
    REVIEW_DEKANAT --> REVISI_DEKANAT: minta revisi
    REVISI_DEKANAT --> REVIEW_DEKANAT: kirim ulang revisi
    REVIEW_DEKANAT --> DISETUJUI: pengesahan final (slot CONFIRMED)
    DISETUJUI --> PELAKSANAAN: kegiatan berlangsung
    PELAKSANAAN --> MENUNGGU_VERIFIKASI_LPJ_SPJ: kirim LPJ + SPJ
    MENUNGGU_VERIFIKASI_LPJ_SPJ --> REVISI_LPJ_SPJ: minta revisi LPJ
    REVISI_LPJ_SPJ --> MENUNGGU_VERIFIKASI_LPJ_SPJ: kirim ulang LPJ/SPJ
    MENUNGGU_VERIFIKASI_LPJ_SPJ --> SELESAI_ARSIP: setujui & arsipkan
    DRAFT --> DIBATALKAN: batal
    REVIEW_PEMBINA --> DIBATALKAN: batal (lepas slot)
    REVISI_PEMBINA --> DIBATALKAN: batal (lepas slot)
    REVISI_BEM --> DIBATALKAN: batal (lepas slot)
    REVISI_DEKANAT --> DIBATALKAN: batal (lepas slot)
    DISETUJUI --> DIBATALKAN: batal Dekanat (lepas slot)
```

### 8.2 Ringkasan Aturan Bisnis (AB-01..AB-10 & JD-01..JD-11)

- **AB-01 & AB-02:** Penerusan ke BEM mewajibkan TTD Pembina; penerusan ke Dekanat mewajibkan TTD Pembina dan BEM.
- **AB-03 & AB-04:** Permintaan revisi wajib menyertakan catatan; setiap revisi menghasilkan versi PDF baru (`versionNumber + 1`).
- **AB-05 & AB-06:** LPJ dan SPJ hanya dapat diajukan setelah kegiatan selesai dan langsung menuju Dekanat.
- **AB-07:** Pengajuan terbuka sepanjang tahun kecuali Dekanat mengaktifkan pembatasan periode di Pengaturan/Periode.
- **AB-08:** Validasi berkas memeriksa ekstensi, MIME type, ukuran maksimal 10 MB, dan 5 byte header `%PDF-`.
- **AB-09 & AB-10:** Tanda tangan digital dan log aktivitas bersifat append-only (dilindungi trigger PostgreSQL); setiap transisi mencatat notifikasi dan audit log secara atomik.
- **JD-01 s.d. JD-11 (Anti-Bentrok Gedung):** Bentrok terjadi bila gedung sama dan rentang `[start_at, end_at)` tumpang tindih (contoh: 08.00-10.00 tidak bentrok dengan 10.00-12.00). Dilindungi oleh UI `VenueSlotPicker`, pengecekan transaksi server, dan PostgreSQL `btree_gist` exclusion constraint (`venue_slots_no_overlap`) untuk status `HOLD`, `CONFIRMED`, dan `BLOCK`.

---

## 9. Arsitektur Teknis & Kontrak API

### 9.1 Model Data (12 Model Prisma)
`AcademicPeriod`, `Organization`, `User`, `Venue`, `EventSubmission`, `VenueSlot`, `DocumentVersion`, `Review`, `DigitalSignature`, `Notification`, `ActivityLog`, `SystemSetting`.

### 9.2 Daftar Route Handlers (22 Endpoint)

| Grup | Endpoint | Fungsi Utama |
|---|---|---|
| Publik | `GET /api/health`, `GET /api/public/events`, `GET /api/verify/[signatureId]` | Status layanan, event terpublikasi, verifikasi tanda tangan QR & SHA-256 |
| Auth & Profil | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/profile` | Sesi cookie Supabase SSR, data pengguna aktif, ubah profil/sandi/warna QR |
| Pengajuan & Berkas | `GET/POST /api/submissions`, `GET/PATCH/DELETE /api/submissions/[id]`, `POST /api/submissions/[id]/review`, `POST /api/submissions/[id]/lpj`, `POST /api/submissions/[id]/lpj/verify`, `POST /api/documents/upload`, `GET /api/documents/[id]/download` | CRUD pengajuan, submit draft, penguncian slot, telaah & TTD QR, verifikasi LPJ, upload PDF tervalidasi `%PDF-`, unduhan signed URL ber-IDOR guard |
| Jadwal & Notifikasi | `GET/POST/DELETE /api/calendar`, `GET/PATCH /api/notifications` | Slot gedung, blokir/buka blokir Dekanat, notifikasi & tandai baca |
| Administrasi Dekanat | `/api/admin/organizations`, `/api/admin/users`, `/api/admin/venues`, `/api/admin/periods`, `/api/admin/logs`, `/api/admin/settings` | Manajemen master data, provisioning akun Auth + kuota ORMAWA, periode, log audit, dan pengaturan |

---

## 10. Kebutuhan Non-Fungsional

| ID | Aspek | Target |
|---|---|---|
| KNF-01 | Kinerja | Aksi utama selesai <= 3 detik; seluruh tampilan statis dan API dioptimalkan pada Next.js 15 |
| KNF-02 | Keamanan | Hash sandi bcrypt (Supabase Auth), cookie `httpOnly`, header keamanan HTTP (HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy), RBAC fail-closed, RLS PostgreSQL |
| KNF-03 | Kegunaan | Pesan error konsisten sesuai 4.7.6, navigasi adaptif per peran, umpan balik toast dan status visual jelas |
| KNF-06 | Responsivitas | Mendukung layar 360 px (mobile) hingga 1440 px (desktop) pada Chrome, Edge, Firefox, Safari |
| KNF-10 / 11 | Auditabilitas & Integritas | Trigger append-only untuk log aktivitas dan tanda tangan; deteksi perubahan 1 byte PDF via SHA-256 |
| KNF-12 | Validasi Berkas | Hanya PDF valid (`%PDF-`) maksimal 10 MB disimpan pada bucket private Supabase Storage |
| KNF-13 / 14 | Integritas Jadwal & Konkurensi | Exclusion constraint `venue_slots_no_overlap` dan optimistic locking (`version`) |

---

## 11. Pengujian, Manajemen Bug & Keterlacakan (Bab VI Laporan)

### 11.1 Daftar Test Case Black-Box (TC-01 s.d. TC-40)

| ID | Acuan | Skenario Uji | Ekspektasi |
|---|---|---|---|
| TC-01 | KF-01 | Admin Dekanat membuat akun ORMAWA (kuota <= 5) dan mencoba melampaui kuota | Akun <= 5 berhasil disinkronkan ke Supabase Auth; akun ke-6 ditolak |
| TC-02 | KF-01 | Pembuatan akun dengan email yang sudah terdaftar | Ditolak dengan pesan `Email sudah digunakan` |
| TC-03 | KF-01, KF-17 | Login valid untuk 4 peran (ORMAWA, Pembina, BEM, Dekanat) | Masuk `/dashboard` dengan menu, KPI, dan cakupan data sesuai peran |
| TC-04 | KF-01 | Login dengan sandi salah / akun nonaktif | Ditolak `401` / `403` dengan pesan baku 4.7.6 |
| TC-05 | KF-02 | Simpan pengajuan sebagai draft | Status `DRAFT`, slot gedung belum dikunci |
| TC-06 | KF-02 | Kirim pengajuan dengan kolom wajib kosong | Ditolak dengan pesan `Kolom ini wajib diisi` |
| TC-07 | KF-02, KNF-12 | Unggah file non-PDF atau file renamed `.pdf` tanpa `%PDF-` | Ditolak dengan pesan `Berkas harus berformat PDF` |
| TC-08 | KF-02, KNF-12 | Unggah PDF > 10 MB | Ditolak dengan pesan `Ukuran berkas melebihi batas 10 MB` |
| TC-09 | KF-02, KF-15 | Kirim pengajuan lengkap pada slot kosong | Status `REVIEW_PEMBINA`, slot `HOLD`, notifikasi terkirim ke Pembina |
| TC-10 | KF-06, AB-03 | Pembina meminta revisi tanpa catatan | Ditolak dengan pesan `Catatan revisi wajib diisi` |
| TC-11 | KF-06, KF-15 | Pembina meminta revisi disertai catatan | Status `REVISI_PEMBINA`, ORMAWA menerima notifikasi, slot tetap `HOLD` |
| TC-12 | KF-03, AB-04 | ORMAWA mengunggah revisi berulang (v2, v3) | Versi bertambah rapi dan riwayat dokumen lengkap |
| TC-13 | KF-07, AB-01 | Penerusan tahap Pembina tanpa tanda tangan lengkap | Ditolak dengan pesan `Tanda tangan digital belum lengkap, proposal belum dapat diteruskan` |
| TC-14 | KF-07 | Pembina menyetujui dan membubuhkan stempel QR | Status `REVIEW_BEM`, record tanda tangan & SHA-256 tersimpan, notifikasi ke BEM |
| TC-15 | KF-08, AB-01 | BEM mengakses proposal yang belum lolos Pembina | Tidak dapat diproses pada tahap BEM |
| TC-16 | KF-09, AB-02 | Penerusan BEM tanpa TTD Pembina & BEM | Ditolak oleh validasi tahap & tanda tangan |
| TC-17 | KF-08, KF-09 | BEM menyetujui dan membubuhkan stempel QR | Status `REVIEW_DEKANAT`, notifikasi terkirim ke Dekanat |
| TC-18 | KF-10 | Dekanat melakukan pengesahan final | Status `DISETUJUI`, slot berubah `CONFIRMED`, event siap publikasi, notifikasi ke ORMAWA |
| TC-19 | KF-10, AB-03 | Dekanat meminta revisi tanpa catatan | Ditolak dengan pesan `Catatan revisi wajib diisi` |
| TC-20 | KF-05, AB-05 | ORMAWA mengirim LPJ/SPJ sebelum kegiatan selesai | Ditolak dengan pesan `LPJ/SPJ hanya dapat diajukan setelah kegiatan selesai` |
| TC-21 | KF-05, AB-06 | ORMAWA mengirim PDF LPJ & SPJ setelah kegiatan selesai | Status `MENUNGGU_VERIFIKASI_LPJ_SPJ`, notifikasi masuk ke Dekanat |
| TC-22 | KF-11 | Dekanat menyetujui atau meminta revisi LPJ/SPJ | Status berubah ke `SELESAI_ARSIP` atau `REVISI_LPJ_SPJ` |
| TC-23 | KF-12 | Dekanat memfilter semua pengajuan berdasarkan status & organisasi | Daftar menampilkan data sesuai filter |
| TC-24 | KF-13 | Dekanat mengekspor laporan rekapitulasi | File rekap CSV terunduh valid |
| TC-25 | KF-14 | Dekanat menghapus data master yang masih dipakai | Ditolak dengan pesan `Data masih digunakan dan tidak dapat dihapus` |
| TC-26 | KF-04 | ORMAWA melihat detail pengajuan | Stepper, jadwal slot, dokumen, dan timeline tampil lengkap |
| TC-27 | KF-15, AB-10 | Transisi status pengajuan | Notifikasi masuk ke lonceng topbar dan halaman `/notifikasi` |
| TC-28 | KF-16, KNF-10 | Pemeriksaan log audit & uji larangan ubah/hapus log di DB | Log mencatat aktor, aksi, dan waktu; UPDATE/DELETE ditolak trigger DB |
| TC-29 | KNF-11, AB-09 | Uji file PDF asli vs file yang diubah 1 byte di `/verify/[id]` | File asli cocok 100%; file termodifikasi menampilkan peringatan tidak cocok |
| TC-30 | KNF-02 | Non-Dekanat mengakses `/dekanat/*` atau `/api/admin/*` | Diblokir `307` / `403` dengan pesan `Anda tidak memiliki akses ke halaman ini` |
| TC-31 | KNF-02 | Pemeriksaan hash sandi di `auth.users` Supabase | Tersimpan sebagai hash bcrypt, bukan plaintext |
| TC-32 | KNF-01 | Pengukuran waktu respons login, daftar pengajuan, dan verifikasi | Respons <= 3 detik |
| TC-33 | KNF-06 | Pengujian responsivitas viewport 360 px s.d. 1440 px | Tata letak rapi tanpa overflow horizontal |
| TC-34 | KF-17 | Logout, ubah profil, ubah sandi (verifikasi sandi lama), dan warna QR | Sesi berakhir saat logout; perubahan profil & sandi tersimpan |
| TC-35 | KF-18 | Pengajuan di luar periode aktif saat pembatasan diaktifkan | Ditolak dengan pesan `Pengajuan di luar periode yang ditetapkan Dekanat` |
| TC-36 | JD-01..03 | ORMAWA A mengunci Aula 08.00-12.00; ORMAWA B mencoba 11.00-13.00 vs 12.00-14.00 | 11.00-13.00 ditolak `SCHEDULE_CONFLICT`; 12.00-14.00 diizinkan |
| TC-37 | JD-05, JD-07 | Pembatalan pengajuan atau lepas blokir gedung Dekanat | Slot berubah `RELEASED` dan kembali tersedia untuk dipilih |
| TC-38 | KNF-13, KNF-14 | Submit paralel pada slot sama / review paralel pada pengajuan sama | Tepat 1 berhasil, lainnya ditolak `SCHEDULE_CONFLICT` / `CONCURRENT_MODIFICATION` |
| TC-39 | Publik | Pengunjung tanpa login membuka `/`, `/agenda`, `/poster`, `/verify/[id]` | Seluruh konten publik tampil normal tanpa redirect ke login |
| TC-40 | Operasional | Pemeriksaan endpoint `/api/health` dan `POST /api/auth/login` di production | `/api/health` mengembalikan `status: healthy`; keempat peran lolos login & RBAC |

### 11.2 Klasifikasi Severity Bug

| Severity | Kriteria | Gate Rilis |
|---|---|---|
| Critical (S1) | Alur inti putus, celah RBAC, kebocoran data/secret, bentrok jadwal lolos | Wajib 0 |
| High (S2) | Fitur utama tidak sesuai aturan bisnis tanpa workaround | Wajib 0 |
| Medium (S3) | Gangguan UX atau tampilan pada viewport tertentu | Diselesaikan sebelum final |
| Low (S4) | Kosmetik, typo, jarak visual minor | Backlog polish |

### 11.3 Matriks Keterlacakan (KF -> Halaman -> API -> TC)

| Kebutuhan | Halaman Frontend | Endpoint API | Test Case |
|---|---|---|---|
| KF-01, KF-17 | `/login`, `/profil`, `/dekanat/master/pengguna` | `/api/auth/*`, `/api/profile`, `/api/admin/users` | TC-01..04, TC-34 |
| KF-02, KF-03 | `/pengajuan/baru`, `/pengajuan/[id]/edit` | `/api/submissions`, `/api/submissions/[id]`, `/api/documents/*` | TC-05..09, TC-12 |
| KF-04 | `/dashboard`, `/pengajuan`, `/pengajuan/[id]` | `/api/submissions`, `/api/submissions/[id]` | TC-26 |
| KF-05 | `/pengajuan/[id]/lpj` | `/api/submissions/[id]/lpj`, `/api/documents/upload` | TC-20, TC-21 |
| KF-06..KF-10 | `/telaah`, `/telaah/[id]` | `/api/submissions/[id]/review` | TC-10, 11, 13..19 |
| KF-11 | `/dekanat/lpj`, `/dekanat/lpj/[id]` | `/api/submissions/[id]/lpj/verify` | TC-22 |
| KF-12, KF-13 | `/dekanat/pengajuan`, `/dekanat/laporan` | `/api/submissions` | TC-23, TC-24 |
| KF-14 | `/dekanat/master/{organisasi,pengguna,gedung}` | `/api/admin/{organizations,users,venues}` | TC-25 |
| KF-15 | Topbar, `/notifikasi` | `/api/notifications` | TC-09, 11, 27 |
| KF-16 | `/dekanat/log-aktivitas` | `/api/admin/logs` | TC-28 |
| KF-18, JD-01..11 | `/kalender`, `/dekanat/periode`, `VenueSlotPicker` | `/api/calendar`, `/api/admin/periods`, `/api/admin/settings` | TC-35..38 |
| Publik & Verifikasi | `/`, `/agenda`, `/poster`, `/verifikasi`, `/verify/[signatureId]` | `/api/public/events`, `/api/verify/[signatureId]`, `/api/health` | TC-29, 39, 40 |
| KNF-01, 02, 06 | Seluruh aplikasi & `src/middleware.ts` | Seluruh endpoint | TC-30..33 |
