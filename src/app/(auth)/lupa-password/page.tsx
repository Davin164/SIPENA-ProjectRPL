'use client';

import Link from 'next/link';
import { CheckCircle2, KeyRound, Loader2, Mail } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { createSupabaseBrowserClient, isSupabaseClientConfigured } from '@/lib/supabase/client';
import { SYSTEM_MESSAGES } from '@/lib/status';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error(SYSTEM_MESSAGES.REQUIRED_FIELD);
      return;
    }

    setLoading(true);
    try {
      if (!isSupabaseClientConfigured()) {
        toast.error('Layanan autentikasi belum dikonfigurasi pada server');
        return;
      }
      const supabase = createSupabaseBrowserClient();
      const redirectTo = `${window.location.origin}/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (error) {
        toast.error('Gagal mengirim tautan pemulihan. Periksa kembali alamat email Anda.');
        return;
      }
      setSent(true);
      toast.success('Permintaan tautan pemulihan kata sandi telah diproses');
    } catch {
      toast.error('Gagal mengirim tautan pemulihan');
    } finally {
      setLoading(false);
    }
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
                Jika email <strong>{email}</strong> terdaftar pada sistem, tautan reset kata sandi
                telah dikirim ke kotak masuk Anda.
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <Button variant="outline" onClick={() => setSent(false)}>
                Kirim ke Email Lain
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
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
            <Button variant="primary" size="lg" type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Kirim Tautan Reset Sandi
            </Button>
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
