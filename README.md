# SiPENA

Sistem Pemberkasan dan Penjadwalan Event ORMAWA/UKM Fakultas Ilmu Komputer, Universitas Sriwijaya.

- **Production:** https://sipena-project-rpl.vercel.app
- **Spesifikasi Produk (PRD):** [docs/PRD.md](./docs/PRD.md)
- **Laporan Audit QA:** [docs/QA_BUG_AUDIT_REPORT.md](./docs/QA_BUG_AUDIT_REPORT.md)

## Ringkasan

SiPENA mendigitalisasi alur administrasi kegiatan organisasi kemahasiswaan (ORMAWA/UKM) Fasilkom Unsri mulai dari pengajuan proposal, penguncian jadwal ruangan tanpa bentrok, pengesahan tanda tangan digital berbasis QR secara berjenjang (Dosen Pembina -> BEM -> Dekanat), pelaporan LPJ/SPJ, hingga publikasi jadwal dan poster kegiatan untuk mahasiswa umum.

## Fitur Utama

- **Portal Publik (tanpa login):** Beranda dengan sorotan event aktif, daftar kegiatan terpublikasi, galeri poster (`/poster`), jadwal agenda penuh (`/agenda`), dan verifikasi keaslian dokumen QR/SHA-256 (`/verifikasi` dan `/verify/[signatureId]`).
- **Anti-Bentrok Ruangan 3 Lapis:** Validasi pemilihan slot di UI (`VenueSlotPicker`), pengecekan server, dan PostgreSQL `btree_gist` exclusion constraint (`venue_slots_no_overlap`) pada tabel `venue_slots` dengan aturan interval `[start_at, end_at)`.
- **Pengesahan Berjenjang & Stempel QR:** Alur persetujuan bertahap (Pembina -> BEM -> Dekanat) dengan stempel QR terverifikasi, hash SHA-256, serta uji integritas file PDF langsung di browser via Web Crypto API.
- **Keamanan & Isolasi Data:** Autentikasi cookie HTTP-only via `@supabase/ssr`, middleware RBAC fail-closed, validasi header berkas `%PDF-` (maksimal 10 MB), bucket private Supabase Storage dengan signed URL, optimistic locking (`version`), dan log audit append-only.
- **Akses Pengurus Tertutup:** Tidak ada registrasi mandiri terbuka; akun pengurus dibatasi maksimal 5 akun per ORMAWA/UKM per periode dan dikelola oleh Superadmin Kampus (Dekanat).

## Peran Pengguna (RBAC)

| Peran | Kode | Ruang Lingkup Utama |
|---|---|---|
| Publik | `GUEST` | Beranda, agenda terpublikasi, galeri poster, verifikasi dokumen QR/SHA-256 |
| Organisasi / UKM | `ORMAWA` | Ajukan proposal, pilih & kunci slot ruangan (`HOLD`), unggah revisi, kirim LPJ/SPJ |
| Dosen Pembina | `PEMBINA` | Telaah tahap 1 organisasi binaan, minta revisi atau bubuhkan stempel QR ke BEM |
| Ketua BEM | `BEM` | Telaah tahap 2 lintas ORMAWA yang lolos Pembina, teruskan ke Dekanat |
| Dekanat (Superadmin) | `DEKANAT` | Pengesahan final (`CONFIRMED`), verifikasi LPJ/SPJ & arsip, blokir ruangan, master data, ekspor rekap CSV, log audit |

## Teknologi

| Lapisan | Teknologi |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript (`strict`) |
| UI & Visualisasi | Tailwind CSS, Radix UI, Lucide Icons, Recharts, Sonner |
| Validasi & QR | Zod, `qrcode`, Web Crypto API (SHA-256) |
| Database & ORM | Supabase PostgreSQL 17 (`btree_gist`), Prisma ORM 6 |
| Auth & Storage | Supabase Auth (`@supabase/ssr`), Supabase Storage (private bucket) |
| Hosting | Vercel (region `sin1`) |

## Struktur Direktori

```text
prisma/
  schema.prisma              # 12 model utama (User, Organization, VenueSlot, EventSubmission, dll.)
  apply-sql.ts               # Exclusion constraint anti-bentrok, trigger append-only, RLS
  seed.ts                    # Data awal organisasi, gedung, dan contoh pengajuan
src/
  middleware.ts              # Guard sesi & proteksi rute RBAC
  app/
    (public)/                # Beranda (/), /agenda, /poster, /verifikasi, /verify/[signatureId]
    (auth)/                  # /login, /register (info akses tertutup), /lupa-password, /reset-password
    (app)/                   # /dashboard, /pengajuan/*, /telaah/*, /kalender, /notifikasi, /profil, /dekanat/*
    api/                     # 22 Route Handlers (/api/auth/*, /api/submissions/*, /api/admin/*, dll.)
  components/
    layout/                  # AppShell, PublicNavbar, PublicFooter
    providers/               # AuthProvider (sesi live)
    shared/                  # StatusBadge, StageStepper, KpiCard, PdfPreviewPane, QrSignatureStamp, MotionReveal
    ui/                      # Komponen dasar (Button, Card, Dialog, Input, Tabs, Badge)
  features/
    dashboard/               # Dashboard adaptif untuk 4 peran
    schedule/                # VenueSlotPicker anti-bentrok
    submissions/             # Wizard pengajuan 4 langkah
  lib/                       # Prisma client, Supabase SSR/Admin client, validator Zod, formatter, serializer
  types/                     # Definisi tipe domain SiPENA
docs/
  PRD.md                     # Product Requirements Document v5.0
  QA_BUG_AUDIT_REPORT.md     # Ringkasan audit bug dan perbaikan QA
```

## Menjalankan Secara Lokal

### Prasyarat
- Node.js 20+
- Proyek Supabase (PostgreSQL, Auth, dan Storage bucket private `sipena-documents`)

### Langkah Setup

1. Clone repositori dan pasang dependensi:
   ```bash
   git clone https://github.com/Davin164/SIPENA-ProjectRPL.git
   cd SIPENA-ProjectRPL
   npm install
   ```

2. Salin konfigurasi environment dan lengkapi nilainya di `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

   Variabel environment yang dibutuhkan:

   | Variabel | Keterangan |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable / anon key Supabase |
   | `SUPABASE_SERVICE_ROLE_KEY` | Secret key server-side (jangan diekspos ke client) |
   | `DATABASE_URL` | Connection string Transaction Pooler port `6543` (`?pgbouncer=true&connection_limit=1`) |
   | `DIRECT_URL` | Connection string Session Pooler port `5432` untuk migrasi/push schema |
   | `NEXT_PUBLIC_APP_URL` | URL aplikasi (`http://localhost:3000` untuk lokal) |
   | `APP_TIMEZONE` | `Asia/Jakarta` |
   | `SEED_INITIAL_PASSWORD` | Kata sandi awal minimal 12 karakter saat menjalankan `npm run db:seed` |

3. Inisialisasi schema, constraint anti-bentrok, dan data awal:
   ```bash
   npm run db:init
   ```

4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
   Aplikasi berjalan di `http://localhost:3000`.

## Skrip Pengujian & Verifikasi

```bash
npm run typecheck    # Pemeriksaan tipe TypeScript
npm run lint         # Pemeriksaan ESLint
npm run build        # Build produksi Next.js
npm run db:validate  # Validasi skema Prisma
```

## Tim Penyusun

Proyek Mata Kuliah Rekayasa Perangkat Lunak (RPL), Kelompok 3 SIREG 3C, Fakultas Ilmu Komputer, Universitas Sriwijaya (TA 2026/2027).

- Adelia Innaa Pertiwi
- Allysa Aqilah Putri
- Davin Gabriel Jonathan
- Elda Mutiara
- Muhammad Ihsan Hanif

Dosen Pengampu: Gabriel Ekoputra Hartono Cahyadi, M.Kom.
