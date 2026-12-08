'use client';

import Link from 'next/link';
import { CheckCircle2, Clock, MailCheck, RefreshCw, XCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { previewToastMessage } from '@/lib/utils';

type VerifyState = 'PENDING' | 'VERIFIED' | 'EXPIRED';

export default function VerifyEmailPage() {
  const [state, setState] = useState<VerifyState>('PENDING');

  return (
    <div className="space-y-4">
      <Card className="shadow-md">
        <CardContent className="p-7 text-center">
          {state === 'PENDING' && (
            <>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-[#1E3A8A]">
                <MailCheck className="h-7 w-7" />
              </div>
              <h1 className="mt-4 text-xl font-extrabold text-slate-900">
                Periksa Kotak Masuk Email Anda
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Kami telah mengirimkan tautan verifikasi ke email organisasi Anda. Klik tautan
                tersebut agar Dekanat dapat mengaktifkan akun dan menetapkan Dosen Pembina.
              </p>
              <div className="mt-6 flex flex-col gap-2.5">
                <Button
                  variant="primary"
                  onClick={() => toast.info(previewToastMessage('Kirim ulang tautan verifikasi'))}
                >
                  <RefreshCw className="h-4 w-4" />
                  Kirim Ulang Tautan Verifikasi
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/login">Kembali ke Halaman Masuk</Link>
                </Button>
              </div>
            </>
          )}

          {state === 'VERIFIED' && (
            <>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h1 className="mt-4 text-xl font-extrabold text-slate-900">
                Email Berhasil Diverifikasi!
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Status akun organisasi Anda kini <strong>Menunggu Aktivasi Dekanat</strong>. Anda
                akan menerima pemberitahuan begitu akun aktif dan Dosen Pembina ditetapkan.
              </p>
              <div className="mt-6">
                <Button variant="primary" className="w-full" asChild>
                  <Link href="/login">Lanjut ke Halaman Masuk</Link>
                </Button>
              </div>
            </>
          )}

          {state === 'EXPIRED' && (
            <>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <Clock className="h-7 w-7" />
              </div>
              <h1 className="mt-4 text-xl font-extrabold text-slate-900">
                Tautan Verifikasi Sudah Kedaluwarsa
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Tautan verifikasi hanya berlaku selama 24 jam. Silakan minta tautan verifikasi baru
                ke email organisasi Anda.
              </p>
              <div className="mt-6">
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={() => {
                    toast.success(previewToastMessage('Tautan verifikasi baru dikirim'));
                    setState('PENDING');
                  }}
                >
                  Kirim Tautan Baru
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Preview State Switcher */}
      <div className="rounded-[10px] border border-slate-200 bg-white p-3 text-center">
        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
          Pratinjau Status Verifikasi UI
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-1.5">
          {(['PENDING', 'VERIFIED', 'EXPIRED'] as VerifyState[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setState(s)}
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold ${
                state === s
                  ? 'border-[#1E3A8A] bg-blue-50 text-[#1E3A8A]'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {s === 'EXPIRED' && <XCircle className="h-3 w-3" />}
              {s === 'PENDING' ? 'Menunggu' : s === 'VERIFIED' ? 'Terverifikasi' : 'Kedaluwarsa'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
