import Link from 'next/link';
import { Building2, FileCheck2, Mail, MapPin, ShieldCheck } from 'lucide-react';

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Identity */}
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#1E3A8A] text-white">
                <FileCheck2 className="h-5 w-5" />
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-slate-950 bg-[#F59E0B]" />
              </div>
              <div>
                <p className="text-base font-extrabold tracking-tight text-white">SiPENA</p>
                <p className="text-xs text-slate-400">
                  Sistem Pemberkasan &amp; Penjadwalan Event ORMAWA/UKM
                </p>
              </div>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              Platform terpadu Fakultas Ilmu Komputer Universitas Sriwijaya untuk pengajuan proposal
              kegiatan, penguncian jadwal gedung anti-bentrok, pengesahan tanda tangan digital
              berjenjang, dan pelaporan LPJ/SPJ.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#F59E0B]" />
                Kampus Palembang (Bukit) &amp; Indralaya
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-[#F59E0B]" />
                kemahasiswaan@fasilkom.unsri.ac.id
              </span>
            </div>
          </div>

          {/* Portal Links */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white">Portal Publik</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Beranda SiPENA
                </Link>
              </li>
              <li>
                <Link href="/agenda" className="transition-colors hover:text-white">
                  Agenda Kegiatan Disetujui
                </Link>
              </li>
              <li>
                <Link href="/verifikasi" className="transition-colors hover:text-white">
                  Verifikasi QR &amp; Hash Dokumen
                </Link>
              </li>
              <li>
                <Link
                  href="/verify/33333333-3333-4333-8333-333333333333"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  Contoh Halaman Verifikasi
                </Link>
              </li>
            </ul>
          </div>

          {/* Access Links */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white">Akses Pengguna</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/login" className="transition-colors hover:text-white">
                  Masuk ke Sistem
                </Link>
              </li>
              <li>
                <Link href="/register" className="transition-colors hover:text-white">
                  Pendaftaran Akun ORMAWA
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="transition-colors hover:text-white">
                  Pratinjau Dashboard (4 Peran)
                </Link>
              </li>
              <li>
                <Link href="/lupa-password" className="transition-colors hover:text-white">
                  Pemulihan Kata Sandi
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-slate-400" />
            <span>
              © 2026 Fakultas Ilmu Komputer Universitas Sriwijaya · Kelompok 3 SIREG 3C (Proyek RPL
              TA 2026/2027)
            </span>
          </div>
          <span className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-[11px] font-medium text-slate-400">
            Versi Pratinjau UI · Next.js + TypeScript
          </span>
        </div>
      </div>
    </footer>
  );
}
