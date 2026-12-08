import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft, CalendarCheck2, FileCheck2, QrCode, ShieldCheck } from 'lucide-react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-[#F8FAFC] lg:grid-cols-12">
      {/* Left Institutional Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#1E3A8A] p-10 text-white lg:col-span-5 lg:flex xl:p-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#F59E0B]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />

        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-[12px] bg-white text-[#1E3A8A] shadow">
              <FileCheck2 className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#1E3A8A] bg-[#F59E0B]" />
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight text-white">SiPENA</p>
              <p className="text-xs text-blue-200">Fakultas Ilmu Komputer · Unsri</p>
            </div>
          </Link>

          <div className="mt-14 space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-amber-300">
              Tahun Akademik 2026/2027
            </span>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight">
              Portal Pemberkasan &amp; Penjadwalan Event ORMAWA Terpadu
            </h1>
            <p className="text-sm leading-relaxed text-blue-100">
              Kelola pengajuan proposal, penguncian ruangan tanpa bentrok, tanda tangan digital
              berjenjang, hingga arsip LPJ/SPJ secara transparan.
            </p>
          </div>

          <div className="mt-10 space-y-4">
            <div className="flex items-start gap-3 rounded-[12px] border border-white/10 bg-white/5 p-3.5">
              <CalendarCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
              <div>
                <p className="text-sm font-bold">Slot Gedung Anti-Bentrok</p>
                <p className="text-xs text-blue-100/80">
                  Sistem mengunci tempat dan jam secara otomatis begitu proposal diajukan.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-[12px] border border-white/10 bg-white/5 p-3.5">
              <QrCode className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
              <div>
                <p className="text-sm font-bold">Pengesahan Digital + QR SHA-256</p>
                <p className="text-xs text-blue-100/80">
                  Dosen Pembina → BEM → Dekanat membubuhkan TTD digital terverifikasi.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-[12px] border border-white/10 bg-white/5 p-3.5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
              <div>
                <p className="text-sm font-bold">Riwayat Audit Terjaga</p>
                <p className="text-xs text-blue-100/80">
                  Setiap revisi versi PDF dan keputusan penelaah terdokumentasi rapi.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-blue-200/80">
          © 2026 Fasilkom Universitas Sriwijaya · Kelompok 3 SIREG 3C
        </p>
      </aside>

      {/* Right Content Area */}
      <main className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-7 lg:p-12">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition-colors hover:text-[#1E3A8A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
          <Link href="/verifikasi" className="text-xs font-semibold text-[#1E3A8A] hover:underline">
            Verifikasi QR Dokumen →
          </Link>
        </div>

        <div className="mx-auto my-8 w-full max-w-md">{children}</div>

        <p className="text-center text-xs text-slate-400">
          Butuh bantuan aktivasi akun? Hubungi Kemahasiswaan Dekanat Fasilkom Unsri.
        </p>
      </main>
    </div>
  );
}
