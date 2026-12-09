'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import { Suspense, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { SYSTEM_MESSAGES } from '@/lib/status';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const rawNext = searchParams.get('next') ?? '/dashboard';
  const safeNext = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMsg(SYSTEM_MESSAGES.REQUIRED_FIELD);
      return;
    }
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMsg(data.error ?? SYSTEM_MESSAGES.INVALID_CREDENTIALS);
        return;
      }

      await refreshUser();
      toast.success(`Selamat datang, ${data.user?.name ?? 'Pengguna SiPENA'}`);
      router.replace(safeNext);
      router.refresh();
    } catch {
      setErrorMsg('Gagal terhubung ke server autentikasi');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <Badge variant="primary" className="w-fit">
          Portal Autentikasi SiPENA
        </Badge>
        <CardTitle className="pt-1 text-2xl font-extrabold">Masuk ke Akun Anda</CardTitle>
        <CardDescription>
          Gunakan email resmi pengurus ORMAWA/UKM, Dosen Pembina, BEM, atau Dekanat Fasilkom Unsri.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {errorMsg && (
          <div className="mb-4 flex items-start gap-2.5 rounded-[10px] border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" required>
              Alamat Email
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@fasilkom.unsri.ac.id"
              autoComplete="email"
              required
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" required>
                Kata Sandi
              </Label>
              <Link
                href="/lupa-password"
                className="text-xs font-semibold text-[#1E3A8A] hover:underline"
              >
                Lupa kata sandi?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                autoComplete="current-password"
                className="pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-2.5 top-2.5 rounded p-1 text-slate-400 hover:text-slate-700"
                aria-label="Tampilkan atau sembunyikan kata sandi"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button variant="primary" size="lg" type="submit" className="w-full" disabled={submitting}>
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            Masuk ke SiPENA
          </Button>
        </form>

        <div className="mt-5 rounded-[10px] border border-slate-200 bg-slate-50 px-3.5 py-3 text-center text-xs leading-relaxed text-slate-600">
          <strong className="text-slate-800">Akses Internal Tertutup</strong> — Akun pengurus
          ORMAWA/UKM (maks. <strong>5 akun per organisasi/periode</strong>) diterbitkan dan dirotasi
          setiap tahun oleh <strong>Superadmin Kampus (Dekanat Fasilkom Unsri)</strong>.
        </div>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Card className="shadow-md">
          <CardContent className="flex items-center justify-center py-14">
            <Loader2 className="h-6 w-6 animate-spin text-[#1E3A8A]" />
          </CardContent>
        </Card>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
