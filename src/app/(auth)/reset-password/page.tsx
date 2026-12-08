'use client';

import Link from 'next/link';
import { CheckCircle2, Lock } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { previewToastMessage } from '@/lib/utils';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      toast.error('Kata sandi baru minimal 8 karakter');
      return;
    }
    if (password !== confirm) {
      toast.error('Konfirmasi kata sandi tidak cocok');
      return;
    }
    setDone(true);
    toast.success(previewToastMessage('Kata sandi berhasil diperbarui'));
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-[10px] bg-blue-50 text-[#1E3A8A]">
          <Lock className="h-5 w-5" />
        </div>
        <CardTitle className="text-2xl font-extrabold">Atur Kata Sandi Baru</CardTitle>
        <CardDescription>
          Buat kata sandi baru yang kuat untuk menjaga keamanan akun SiPENA Anda.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {done ? (
          <div className="space-y-4 rounded-[12px] border border-emerald-200 bg-emerald-50/60 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <div>
              <p className="text-base font-extrabold text-emerald-900">
                Kata Sandi Berhasil Diperbarui
              </p>
              <p className="mt-1 text-xs text-emerald-800">
                Silakan masuk kembali ke SiPENA menggunakan kata sandi baru Anda.
              </p>
            </div>
            <Button variant="primary" className="w-full" asChild>
              <Link href="/login">Masuk Sekarang</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="new-pass" required>
                Kata Sandi Baru
              </Label>
              <Input
                id="new-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm-new-pass" required>
                Ulangi Kata Sandi Baru
              </Label>
              <Input
                id="confirm-new-pass"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Ketik ulang kata sandi baru"
              />
            </div>
            <Button variant="primary" size="lg" type="submit" className="w-full">
              Simpan Kata Sandi Baru
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
