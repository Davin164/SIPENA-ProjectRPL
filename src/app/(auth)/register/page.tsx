import Link from 'next/link';
import { ArrowLeft, CalendarDays, LockKeyhole, ShieldCheck, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function RegisterClosedPage() {
  return (
    <Card className="shadow-md">
      <CardHeader>
        <Badge variant="primary" className="w-fit">
          <LockKeyhole className="h-3.5 w-3.5" />
          Akses Internal Terbatas
        </Badge>
        <CardTitle className="pt-1 text-2xl font-extrabold">
          Pendaftaran Mandiri Dinonaktifkan
        </CardTitle>
        <CardDescription>
          Demi keamanan dan privasi pemberkasan kampus, akun SiPENA tidak dibuka untuk registrasi
          publik.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2.5 rounded-[12px] border border-blue-200 bg-blue-50/70 p-4 text-xs leading-relaxed text-slate-700">
          <p className="flex items-center gap-1.5 font-bold text-[#1E3A8A]">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Kebijakan Pengelolaan Akun ORMAWA/UKM Fasilkom Unsri
          </p>
          <ul className="list-disc space-y-1.5 pl-4">
            <li>
              Setiap ORMAWA/UKM hanya diberikan maksimal <strong>5 akun pengurus inti</strong>{' '}
              (mis. Ketua Umum, Wakil Ketua, Sekretaris, Bendahara, Koordinator Acara).
            </li>
            <li>
              Pembuatan akun baru, pergantian pengurus tahunan (rotasi periode), dan penonaktifan
              akun hanya dilakukan oleh <strong>Superadmin Kampus (Dekanat / Kemahasiswaan)</strong>.
            </li>
            <li>
              Hubungi Bagian Kemahasiswaan Fasilkom Unsri dengan melampirkan SK Kepengurusan aktif
              untuk aktivasi atau rotasi akun periode baru.
            </li>
          </ul>
        </div>

        <div className="flex items-start gap-2.5 rounded-[10px] border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
          <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A8A]" />
          <span>
            Mahasiswa umum tetap dapat melihat jadwal event ORMAWA dan memverifikasi keaslian QR
            dokumen tanpa perlu memiliki akun.
          </span>
        </div>

        <div className="flex flex-col gap-2 pt-1 sm:flex-row">
          <Button variant="primary" className="flex-1" asChild>
            <Link href="/login">
              <ArrowLeft className="h-4 w-4" />
              Masuk ke Portal Pengurus
            </Link>
          </Button>
          <Button variant="outline" className="flex-1" asChild>
            <Link href="/agenda">
              <CalendarDays className="h-4 w-4" />
              Lihat Agenda Event
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
