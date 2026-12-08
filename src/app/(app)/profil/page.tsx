'use client';

import {
  CheckCircle2,
  Eraser,
  FileSignature,
  KeyRound,
  Save,
  ShieldCheck,
  UserCircle2,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { useRolePreview } from '@/components/providers/role-preview-provider';
import { FileDropzone } from '@/components/shared/file-dropzone';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ROLE_LABELS } from '@/lib/status';
import { previewToastMessage } from '@/lib/utils';

export default function ProfilePage() {
  const { role, user } = useRolePreview();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPoint(e);
    ctx.strokeStyle = '#1E3A8A';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const handleClearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profil &amp; Spesimen Tanda Tangan"
        description="Kelola informasi akun, keamanan kata sandi, dan spesimen tanda tangan digital Anda."
        badge={<Badge variant="primary">{ROLE_LABELS[role].name}</Badge>}
      />

      <Tabs defaultValue={role === 'ORMAWA' ? 'profil' : 'spesimen'}>
        <TabsList>
          <TabsTrigger value="profil">
            <UserCircle2 className="h-4 w-4" />
            Data Diri
          </TabsTrigger>
          <TabsTrigger value="keamanan">
            <KeyRound className="h-4 w-4" />
            Keamanan &amp; Sandi
          </TabsTrigger>
          <TabsTrigger value="spesimen">
            <FileSignature className="h-4 w-4" />
            Spesimen TTD Digital
          </TabsTrigger>
        </TabsList>

        {/* Tab Data Diri */}
        <TabsContent value="profil">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Informasi Akun ({ROLE_LABELS[role].name})</CardTitle>
              <CardDescription>
                Nama dan jabatan ini akan dicantumkan pada dokumen pengajuan maupun lembar
                pengesahan digital.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  toast.success(previewToastMessage('Perubahan profil disimpan'));
                }}
                className="space-y-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label required>Nama Lengkap &amp; Gelar</Label>
                    <Input key={user.id + '-name'} defaultValue={user.name} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Email Institusi</Label>
                    <Input key={user.id + '-email'} defaultValue={user.email} disabled />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label required>Jabatan / Posisi</Label>
                    <Input key={user.id + '-pos'} defaultValue={user.positionTitle} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>No. WhatsApp / Telepon</Label>
                    <Input key={user.id + '-phone'} defaultValue={user.phone} />
                  </div>
                </div>

                {user.organizationName && (
                  <div className="space-y-1.5">
                    <Label>Organisasi / UKM</Label>
                    <Input defaultValue={user.organizationName} disabled />
                  </div>
                )}

                <Button variant="primary" type="submit">
                  <Save className="h-4 w-4" />
                  Simpan Perubahan Profil
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Keamanan */}
        <TabsContent value="keamanan">
          <Card className="max-w-xl">
            <CardHeader>
              <CardTitle>Ubah Kata Sandi</CardTitle>
              <CardDescription>
                Gunakan kombinasi minimal 8 karakter dengan huruf besar dan angka.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  toast.success(previewToastMessage('Kata sandi berhasil diperbarui'));
                }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label required>Kata Sandi Saat Ini</Label>
                  <Input type="password" placeholder="••••••••" />
                </div>
                <div className="space-y-1.5">
                  <Label required>Kata Sandi Baru</Label>
                  <Input type="password" placeholder="Minimal 8 karakter" />
                </div>
                <div className="space-y-1.5">
                  <Label required>Konfirmasi Kata Sandi Baru</Label>
                  <Input type="password" placeholder="Ulangi kata sandi baru" />
                </div>
                <Button variant="primary" type="submit">
                  Perbarui Kata Sandi
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Spesimen TTD Digital */}
        <TabsContent value="spesimen">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Interactive Canvas Pad */}
            <Card className="lg:col-span-7">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>Gambar Spesimen Tanda Tangan</CardTitle>
                    <CardDescription>
                      Gunakan mouse atau layar sentuh untuk menggambar spesimen tanda tangan Anda.
                    </CardDescription>
                  </div>
                  {user.hasSignatureSpecimen && (
                    <Badge variant="success">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Spesimen Tersimpan
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="overflow-hidden rounded-[12px] border-2 border-dashed border-slate-300 bg-white">
                  <canvas
                    ref={canvasRef}
                    width={600}
                    height={210}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerLeave={handlePointerUp}
                    className="h-[210px] w-full cursor-crosshair touch-none"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Button variant="outline" size="sm" onClick={handleClearCanvas}>
                    <Eraser className="h-4 w-4" />
                    Bersihkan Kanvas
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      toast.success(
                        previewToastMessage(
                          hasDrawn
                            ? 'Spesimen tanda tangan dari kanvas disimpan'
                            : 'Spesimen tanda tangan diperbarui',
                        ),
                      )
                    }
                  >
                    <Save className="h-4 w-4" />
                    Simpan Spesimen TTD
                  </Button>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <FileDropzone
                    label="Atau Unggah Gambar Spesimen TTD Transparan (PNG · Maks. 1 MB)"
                    hint="Format PNG transparan disarankan · Maksimal 1 MB"
                    accept="image/png"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Current Specimen Preview */}
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  Pratinjau pada Lembar Pengesahan
                </CardTitle>
                <CardDescription>
                  Tampilan spesimen Anda saat membubuhkan TTD digital di SiPENA.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-[12px] border border-slate-200 bg-slate-50 p-5 text-center">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#1E3A8A]">
                    {ROLE_LABELS[role].name} · Fasilkom Unsri
                  </p>
                  <p className="my-5 font-serif text-3xl italic text-[#1E3A8A]">
                    {user.name.split(',')[0]}
                  </p>
                  <p className="text-sm font-extrabold text-slate-900">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.positionTitle}</p>
                </div>

                {role === 'ORMAWA' && (
                  <p className="rounded-[10px] border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    Catatan: Akun <strong>ORMAWA</strong> tidak diwajibkan mengisi spesimen TTD.
                    Spesimen tanda tangan digital digunakan oleh <strong>Dosen Pembina</strong>,{' '}
                    <strong>BEM</strong>, dan <strong>Dekanat</strong> saat mengesahkan proposal.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
