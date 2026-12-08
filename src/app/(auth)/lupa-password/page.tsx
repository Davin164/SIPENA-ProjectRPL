'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, KeyRound, Mail } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { previewToastMessage } from '@/lib/utils';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error(SYSTEM_MESSAGES.REQUIRED_FIELD);
      return;
    }
    setSent(true);
    toast.success(previewToastMessage('Tautan atur ulang kata sandi dikirim'));
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-[10px] bg-blue-50 text-[#1E3A8A]">
          <KeyRound className="h-5 w-5" />
        </div>
        <CardTitle className="text-2xl font-extrabold">Lupa Kata Sandi?</CardTitle>
        <CardDescription>
          Masukkan alamat email akun SiPENA Anda untuk menerima tautan pemulihan kata sandi.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {sent ? (
          <div className="space-y-4 rounded-[12px] border border-emerald-200 bg-emerald-50/60 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <div>
              <p className="text-base font-extrabold text-emerald-900">Tautan Pemulihan Terkirim</p>
              <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                Jika email <strong>{email}</strong> terdaftar, tautan reset kata sandi telah dikirim
                ke kotak masuk Anda.
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <Button variant="primary" asChild>
                <Link href="/reset-password">
                  Pratinjau Halaman Reset Sandi
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" onClick={() => setSent(false)}>
                Kirim ke Email Lain
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="forgot-email" required>
                Email Terdaftar
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@fasilkom.unsri.ac.id"
                  className="pl-9"
                />
              </div>
            </div>
            <Button variant="primary" size="lg" type="submit" className="w-full">
              Kirim Tautan Reset Sandi
            </Button>
            <div className="text-center">
              <Link
                href="/reset-password"
                className="text-xs font-semibold text-slate-500 hover:text-[#1E3A8A] hover:underline"
              >
                (Pratinjau UI) Buka langsung halaman Reset Password →
              </Link>
            </div>
          </form>
        )}

        <p className="mt-5 text-center text-sm text-slate-600">
          Sudah ingat kata sandi?{' '}
          <Link href="/login" className="font-bold text-[#1E3A8A] hover:underline">
            Kembali Masuk
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
