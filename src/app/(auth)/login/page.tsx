'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Eye, EyeOff, Loader2, LogIn, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useRolePreview } from '@/components/providers/role-preview-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/toggle-controls';
import { SYSTEM_MESSAGES, type UserRole } from '@/lib/status';

const DEMO_ACCOUNTS: Array<{ role: UserRole; label: string; email: string }> = [
  { role: 'ORMAWA', label: 'ORMAWA (HIMSI)', email: 'himsi@fasilkom.unsri.ac.id' },
  { role: 'PEMBINA', label: 'Dosen Pembina', email: 'pembina1@fasilkom.unsri.ac.id' },
  { role: 'BEM', label: 'BEM Fasilkom', email: 'bem@fasilkom.unsri.ac.id' },
  { role: 'DEKANAT', label: 'Dekanat / Superadmin', email: 'dekanat@fasilkom.unsri.ac.id' },
];

export default function LoginPage() {
  const router = useRouter();
  const { setRole, backendConfigured, refreshUser } = useRolePreview();
  const [email, setEmail] = useState('himsi@fasilkom.unsri.ac.id');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg(SYSTEM_MESSAGES.REQUIRED_FIELD);
      return;
    }
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();

      if (res.status === 503 && data.code === 'BACKEND_NOT_CONFIGURED') {
        const matched = DEMO_ACCOUNTS.find(
          (r) => r.email.toLowerCase() === email.trim().toLowerCase(),
        );
        if (matched) setRole(matched.role);
        toast.info('Mode lokal aktif (env Supabase belum diisi) — masuk ke Dashboard');
        router.push('/dashboard');
        return;
      }

      if (!res.ok) {
        setErrorMsg(data.error ?? SYSTEM_MESSAGES.INVALID_CREDENTIALS);
        return;
      }

      await refreshUser();
      toast.success(`Selamat datang, ${data.user?.name ?? 'Pengguna SiPENA'}`);
      router.push('/dashboard');
      router.refresh();
    } catch {
      setErrorMsg('Gagal terhubung ke server autentikasi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = (item: (typeof DEMO_ACCOUNTS)[number]) => {
    setEmail(item.email);
    setPassword('[SET-STRONG-PRIVATE-SEED-PASSWORD]');
    if (!backendConfigured) {
      setRole(item.role);
      toast.success(`Membuka dashboard sebagai ${item.label}`);
      router.push('/dashboard');
    } else {
      toast.info(`Kredensial demo ${item.label} diisikan — klik Masuk ke SiPENA`);
    }
  };

  return (
    <div className="space-y-5">
      <Card className="shadow-md">
        <CardHeader>
          <Badge variant="primary" className="w-fit">
            Portal Autentikasi SiPENA
          </Badge>
          <CardTitle className="pt-1 text-2xl font-extrabold">Masuk ke Akun Anda</CardTitle>
          <CardDescription>
            Gunakan email resmi organisasi, Dosen Pembina, BEM, atau Dekanat Fasilkom Unsri.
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

            <div className="flex items-center gap-2">
              <Checkbox
                id="remember"
                checked={remember}
                onCheckedChange={(v) => setRemember(Boolean(v))}
              />
              <label
                htmlFor="remember"
                className="cursor-pointer text-xs font-medium text-slate-600"
              >
                Ingat sesi di perangkat ini
              </label>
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
            ORMAWA/UKM (maks. <strong>5 akun per organisasi/periode</strong>) dibuat dan dirotasi
            setiap tahun oleh <strong>Superadmin Kampus (Dekanat Fasilkom Unsri)</strong>.
          </div>
        </CardContent>
      </Card>

      {/* Quick Role Credential Helper */}
      <div className="rounded-[12px] border border-blue-200/80 bg-blue-50/70 p-4">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A8A]">
          <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
          {backendConfigured ? 'Isi Cepat Akun Demo per Peran' : 'Masuk Cepat per Peran'}
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {DEMO_ACCOUNTS.map((item) => (
            <Button
              key={item.role}
              variant="outline"
              size="sm"
              className="justify-start bg-white text-xs"
              onClick={() => handleQuickDemo(item)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
