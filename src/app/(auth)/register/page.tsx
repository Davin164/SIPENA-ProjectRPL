'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Info, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { previewToastMessage } from '@/lib/utils';

export default function RegisterPage() {
  const router = useRouter();
  const [orgName, setOrgName] = useState('');
  const [shortName, setShortName] = useState('');
  const [picName, setPicName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const strength =
    password.length === 0
      ? 0
      : password.length < 6
        ? 1
        : /[A-Z]/.test(password) && /[0-9]/.test(password) && password.length >= 8
          ? 3
          : 2;

  const strengthLabel = ['', 'Lemah (min. 8 karakter)', 'Cukup', 'Kuat'][strength];
  const strengthColor = ['', 'bg-red-500', 'bg-amber-500', 'bg-emerald-600'][strength];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !shortName.trim() || !picName.trim() || !email.trim() || !password) {
      setErrorMsg(SYSTEM_MESSAGES.REQUIRED_FIELD);
      return;
    }
    if (email.trim().toLowerCase() === 'himsi@fasilkom.unsri.ac.id') {
      setErrorMsg(SYSTEM_MESSAGES.EMAIL_TAKEN);
      return;
    }
    if (password !== confirmPass) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok');
      return;
    }
    setErrorMsg(null);
    toast.success(previewToastMessage('Pendaftaran akun ORMAWA berhasil dikirim'));
    router.push('/verify-email');
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <Badge variant="accent" className="w-fit">
          Registrasi Organisasi / UKM
        </Badge>
        <CardTitle className="pt-1 text-2xl font-extrabold">Daftar Akun ORMAWA</CardTitle>
        <CardDescription>
          Khusus organisasi kemahasiswaan &amp; UKM Fasilkom Unsri. Akun Dosen Pembina, BEM, dan
          Dekanat dikelola oleh Dekanat.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="mb-4 flex items-start gap-2.5 rounded-[10px] border border-blue-200 bg-blue-50/70 p-3 text-xs text-slate-700">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A8A]" />
          <span>
            Alur aktivasi: <strong>Daftar</strong> → <strong>Verifikasi Email</strong> →{' '}
            <strong>Aktivasi &amp; Penetapan Dosen Pembina oleh Dekanat</strong>.
          </span>
        </div>

        {errorMsg && (
          <div className="mb-4 flex items-start gap-2 rounded-[10px] border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="orgName" required>
                Nama Organisasi / UKM
              </Label>
              <Input
                id="orgName"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="Contoh: UKM Riset & Inovasi"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="shortName" required>
                Singkatan
              </Label>
              <Input
                id="shortName"
                value={shortName}
                onChange={(e) => setShortName(e.target.value.toUpperCase())}
                placeholder="RISET"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="picName" required>
                Nama Penanggung Jawab
              </Label>
              <Input
                id="picName"
                value={picName}
                onChange={(e) => setPicName(e.target.value)}
                placeholder="Ketua / Sekretaris Umum"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="phone">No. WhatsApp Aktif</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812-xxxx-xxxx"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="reg-email" required>
              Email Organisasi
            </Label>
            <Input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="organisasi@fasilkom.unsri.ac.id"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="reg-pass" required>
              Kata Sandi
            </Label>
            <Input
              id="reg-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter (huruf besar & angka)"
            />
            {strength > 0 && (
              <div className="space-y-1 pt-1">
                <div className="grid grid-cols-3 gap-1">
                  {[1, 2, 3].map((lvl) => (
                    <div
                      key={lvl}
                      className={`h-1.5 rounded-full ${
                        lvl <= strength ? strengthColor : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-[11px] font-medium text-slate-500">
                  Kekuatan sandi: <span className="font-bold text-slate-700">{strengthLabel}</span>
                </p>
              </div>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="confirmPass" required>
              Konfirmasi Kata Sandi
            </Label>
            <Input
              id="confirmPass"
              type="password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              placeholder="Ulangi kata sandi"
            />
            {confirmPass && confirmPass === password && (
              <p className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Kata sandi cocok
              </p>
            )}
          </div>

          <Button variant="primary" size="lg" type="submit" className="mt-2 w-full">
            <UserPlus className="h-4 w-4" />
            Daftar &amp; Kirim Verifikasi Email
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Sudah punya akun?{' '}
          <Link href="/login" className="font-bold text-[#1E3A8A] hover:underline">
            Masuk di sini
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
