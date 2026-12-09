import Link from 'next/link';
import { FileCheck2 } from 'lucide-react';

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#1E3A8A] text-white">
            <FileCheck2 className="h-4 w-4" />
          </div>
          <div className="text-xs text-slate-500">
            <p className="font-bold text-slate-900">
              SiPENA — Fakultas Ilmu Komputer Universitas Sriwijaya
            </p>
            <p className="mt-0.5">
              Kampus Palembang (Bukit) &amp; Indralaya · Tahun Akademik 2026/2027
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
          <Link href="/" className="hover:text-[#1E3A8A]">
            Beranda
          </Link>
          <Link href="/agenda" className="hover:text-[#1E3A8A]">
            Agenda Event
          </Link>
          <Link href="/poster" className="hover:text-[#1E3A8A]">
            Poster Event
          </Link>
          <Link href="/verifikasi" className="hover:text-[#1E3A8A]">
            Verifikasi Dokumen
          </Link>
          <Link href="/login" className="hover:text-[#1E3A8A]">
            Masuk Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
