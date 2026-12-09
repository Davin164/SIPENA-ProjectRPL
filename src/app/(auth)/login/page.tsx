'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Eye, EyeOff, LogIn, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useRolePreview } from '@/components/providers/role-preview-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/toggle-controls';
import { SYSTEM_MESSAGES, type UserRole } from '@/lib/status';
import { previewToastMessage } from '@/lib/utils';

const QUICK_ROLES: Array<{ role: UserRole; label: string; email: string }> = [
  { role: 'ORMAWA', label: 'ORMAWA (HIMSI)', email: 'himsi@fasilkom.unsri.ac.id' },
  { role: 'PEMBINA', label: 'Dosen Pembina', email: 'pembina1@fasilkom.unsri.ac.id' },
  { role: 'BEM', label: 'BEM Fasilkom', email: 'bem@fasilkom.unsri.ac.id' },
  { role: 'DEKANAT', label: 'Dekanat', email: 'dekanat@fasilkom.unsri.ac.id' },
];

export default function LoginPage() {
  const router = useRouter();
  const { setRole } = useRolePreview();
  const [email, setEmail] = useState('himsi@fasilkom.unsri.ac.id');
  const [password, setPassword] = useState('••••••••••••');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg(SYSTEM_MESSAGES.REQUIRED_FIELD);
      return;
    }
    setErrorMsg(null);
    const matched = QUICK_ROLES.find((r) => r.email.toLowerCase() === email.trim().toLowerCase());
    if (matched) {
      setRole(matched.role);
    }
    toast.success(previewToastMessage('Masuk ke Dashboard SiPENA'));
    router.push('/dashboard');
  };

  const handleQuickEnter = (role: UserRole) => {
    setRole(role);
    toast.success(`Membuka pratinjau antarmuka sebagai ${role}`);
    router.push('/dashboard');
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

          <form onSubmit={handleSubmit} className="space-y-4">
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
              <label htmlFor="remember" className="cursor-pointer text-xs font-medium text-slate-600">
                Ingat sesi di perangkat ini
              </label>
            </div>

            <Button variant="primary" size="lg" type="submit" className="w-full">
              <LogIn className="h-4 w-4" />
              Masuk ke SiPENA
            </Button>
          </form>

          {/* Interactive Error State Preview (Report 4.7.6) */}
          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
              Pratinjau Pesan Sistem (Laporan 4.7.6)
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setErrorMsg(SYSTEM_MESSAGES.INVALID_CREDENTIALS)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                Kredensial Salah
              </button>
              <button
                type="button"
                onClick={() => setErrorMsg(SYSTEM_MESSAGES.EMAIL_NOT_VERIFIED)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-800"
              >
                Belum Verifikasi
              </button>
              <button
                type="button"
                onClick={() => setErrorMsg(SYSTEM_MESSAGES.ACCOUNT_INACTIVE)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                Akun Nonaktif
              </button>
              {errorMsg && (
                <button
                  type="button"
                  onClick={() => setErrorMsg(null)}
                  className="rounded-md px-2 py-1 text-[11px] font-semibold text-[#1E3A8A] underline"
                >
                  Bersihkan
                </button>
              )}
            </div>
          </div>

          <div className="mt-5 rounded-[10px] border border-slate-200 bg-slate-50 px-3.5 py-3 text-center text-xs leading-relaxed text-slate-600">
            <strong className="text-slate-800">Akses Internal Tertutup</strong> — Akun pengurus
            ORMAWA/UKM (maks. <strong>5 akun per organisasi/periode</strong>) dibuat dan dirotasi
            setiap tahun oleh <strong>Superadmin Kampus (Dekanat Fasilkom Unsri)</strong>.
          </div>
        </CardContent>
      </Card>

      {/* Quick Role Preview Switcher */}
      <div className="rounded-[12px] border border-blue-200/80 bg-blue-50/70 p-4">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A8A]">
          <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
          Mode Pratinjau UI — Masuk Cepat per Peran
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {QUICK_ROLES.map((item) => (
            <Button
              key={item.role}
              variant="outline"
              size="sm"
              className="justify-start bg-white text-xs"
              onClick={() => handleQuickEnter(item.role)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
