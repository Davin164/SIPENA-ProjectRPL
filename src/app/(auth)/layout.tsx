import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft, FileCheck2 } from 'lucide-react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-[#F8FAFC] lg:grid-cols-12">
      {/* Left Institutional Panel */}
      <aside className="hidden flex-col justify-between bg-[#1E3A8A] p-10 text-white lg:col-span-5 lg:flex xl:p-12">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#1E3A8A]">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-bold tracking-tight text-white">SiPENA</p>
              <p className="text-xs text-blue-200">Fasilkom Universitas Sriwijaya</p>
            </div>
          </Link>

          <div className="mt-16 max-w-sm space-y-4">
            <h1 className="text-3xl font-bold leading-snug tracking-tight">
              Portal Pemberkasan &amp; Jadwal Event ORMAWA
            </h1>
            <p className="text-sm leading-relaxed text-blue-100/90">
              Pengajuan proposal kegiatan, peminjaman ruangan tanpa bentrok, pengesahan tanda tangan
              QR berjenjang, dan pelaporan LPJ/SPJ dalam satu tempat.
            </p>
          </div>
        </div>

        <p className="text-xs text-blue-200/80">
          Fakultas Ilmu Komputer Universitas Sriwijaya, TA 2026/2027
        </p>
      </aside>

      {/* Right Content Area */}
      <main className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-7 lg:p-12">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-[#1E3A8A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Beranda
          </Link>
          <Link href="/verifikasi" className="text-xs font-medium text-[#1E3A8A] hover:underline">
            Verifikasi Dokumen QR
          </Link>
        </div>

        <div className="mx-auto my-8 w-full max-w-md">{children}</div>

        <p className="text-center text-xs text-slate-400">
          Kendala akun? Hubungi Kemahasiswaan Dekanat Fasilkom Unsri.
        </p>
      </main>
    </div>
  );
}
