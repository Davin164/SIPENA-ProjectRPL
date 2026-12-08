'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Eye,
  FileText,
  Info,
  Plus,
  RotateCcw,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/shared/file-dropzone';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, SelectField, Textarea } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/toggle-controls';
import { VenueSlotPicker, type SelectedSlotValue } from '@/features/schedule/venue-slot-picker';
import type { SampleSubmission } from '@/lib/sample-data';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { cn, previewToastMessage } from '@/lib/utils';

const WIZARD_STEPS = [
  { id: 1, title: 'Info Kegiatan', sub: 'Judul, deskripsi & mode' },
  { id: 2, title: 'Jadwal & Gedung', sub: 'Slot anti-bentrok & rundown' },
  { id: 3, title: 'Unggah Proposal PDF', sub: 'Wajib PDF maks. 10 MB' },
  { id: 4, title: 'Pratinjau & Kirim', sub: 'Konfirmasi pengajuan' },
];

export function SubmissionWizard({
  mode,
  initialSubmission,
}: {
  mode: 'create' | 'revision';
  initialSubmission?: SampleSubmission;
}) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [outsidePeriodPreview, setOutsidePeriodPreview] = useState(false);

  // Form UI state
  const [title, setTitle] = useState(
    initialSubmission?.title ?? 'Seminar Nasional Artificial Intelligence & Cloud 2027',
  );
  const [description, setDescription] = useState(
    initialSubmission?.description ??
      'Kegiatan seminar dan diskusi panel bersama praktisi teknologi membahas penerapan AI engineering dan arsitektur cloud bagi mahasiswa Fasilkom Unsri.',
  );
  const [targetParticipants, setTargetParticipants] = useState(
    String(initialSubmission?.targetParticipants ?? 200),
  );
  const [eventMode, setEventMode] = useState<'OFFLINE' | 'ONLINE' | 'HYBRID'>(
    initialSubmission?.eventMode ?? 'HYBRID',
  );
  const [onlineLink, setOnlineLink] = useState(
    initialSubmission?.onlineLink ?? 'https://zoom.us/j/9988776655',
  );
  const [slot, setSlot] = useState<SelectedSlotValue>({
    date: '2026-12-18',
    venueId: 'ven-3',
    venueName: 'Ruang Seminar Lantai 2',
    startHour: 14,
    endHour: 17,
  });
  const [rundown, setRundown] = useState(
    initialSubmission?.rundown ?? [
      { time: '14.00 – 14.30', activity: 'Registrasi & Pembukaan', pic: 'Divisi Acara' },
      { time: '14.30 – 16.30', activity: 'Sesi Materi & Diskusi Panel', pic: 'Moderator' },
      { time: '16.30 – 17.00', activity: 'Tanya Jawab & Penutupan', pic: 'MC' },
    ],
  );
  const [versionNote, setVersionNote] = useState(
    mode === 'revision'
      ? 'Melampirkan surat kesediaan 3 mitra perusahaan dan memperjelas alur registrasi peserta sesuai catatan BEM.'
      : 'Proposal awal kegiatan dilengkapi susunan panitia dan rancangan acara.',
  );
  const [confirmed, setConfirmed] = useState(false);

  const addRundownRow = () => {
    setRundown((prev) => [...prev, { time: '17.00 – 17.30', activity: '', pic: '' }]);
  };

  const removeRundownRow = (idx: number) => {
    setRundown((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveDraft = () => {
    toast.success(previewToastMessage('Draft pengajuan disimpan'));
  };

  const handleSubmitFinal = () => {
    if (!confirmed) {
      toast.error('Centang persetujuan penguncian slot terlebih dahulu');
      return;
    }
    toast.success(
      previewToastMessage(
        mode === 'revision'
          ? 'Revisi proposal v2 berhasil dikirim ulang'
          : 'Pengajuan dikirim ke Dosen Pembina & slot dikunci HOLD',
      ),
    );
    router.push(initialSubmission ? `/pengajuan/${initialSubmission.id}` : '/pengajuan');
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="mb-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href={initialSubmission ? `/pengajuan/${initialSubmission.id}` : '/pengajuan'}>
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Link>
        </Button>
      </div>

      <PageHeader
        title={
          mode === 'revision'
            ? `Perbaiki & Unggah Revisi (${initialSubmission?.code ?? 'EVT-2026-0016'})`
            : 'Ajukan Event Baru'
        }
        description={
          mode === 'revision'
            ? 'Unggah versi PDF terbaru sesuai catatan penelaah. Slot gedung HOLD Anda tetap aman selama masa revisi.'
            : 'Lengkapi 4 langkah berikut untuk mengunci jadwal gedung dan mengirimkan proposal ke Dosen Pembina.'
        }
        badge={
          <Badge variant={mode === 'revision' ? 'warning' : 'primary'}>
            {mode === 'revision' ? 'Mode Revisi Berversi' : 'Periode TA 2026/2027 Aktif'}
          </Badge>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setOutsidePeriodPreview((v) => !v)}
          >
            {outsidePeriodPreview ? 'Tutup Simulasi Periode' : 'Simulasi Di Luar Periode'}
          </Button>
        }
      />

      {/* Outside Period Simulation Banner (TC-27 / Report 4.7.6) */}
      {outsidePeriodPreview && (
        <div className="flex items-start gap-3 rounded-[12px] border border-red-300 bg-red-50 p-4 text-sm text-red-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <p className="font-extrabold text-red-950">{SYSTEM_MESSAGES.OUTSIDE_PERIOD}</p>
            <p className="mt-0.5 text-xs">
              Dekanat menetapkan periode pengajuan kegiatan hanya pada rentang tanggal aktif.
              Hubungi pihak Dekanat bila diperlukan pembukaan periode tambahan.
            </p>
          </div>
        </div>
      )}

      {/* Revision Banner when editing/revising */}
      {mode === 'revision' && initialSubmission?.latestRevisionNote && (
        <div className="rounded-[12px] border border-amber-300 bg-amber-50/90 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
              <RotateCcw className="h-4 w-4 text-amber-700" />
              Catatan Revisi dari {initialSubmission.latestRevisionNote.stage} (
              {initialSubmission.latestRevisionNote.reviewer})
            </div>
            {initialSubmission.revisionDeadlineDays && (
              <Badge variant="warning">
                Batas revisi: Sisa {initialSubmission.revisionDeadlineDays} hari
              </Badge>
            )}
          </div>
          <p className="mt-2 rounded-lg bg-white/80 p-3 text-sm text-amber-950">
            &ldquo;{initialSubmission.latestRevisionNote.note}&rdquo;
          </p>
        </div>
      )}

      {/* 4-Step Wizard Indicator */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {WIZARD_STEPS.map((item) => {
          const isDone = step > item.id;
          const isCurrent = step === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setStep(item.id)}
              className={cn(
                'flex items-center gap-3 rounded-[12px] border p-3.5 text-left transition-all',
                isCurrent && 'border-[#1E3A8A] bg-blue-50/70 shadow-sm',
                isDone && 'border-emerald-200 bg-emerald-50/40',
                !isCurrent && !isDone && 'border-slate-200 bg-white hover:bg-slate-50',
              )}
            >
              <span
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold',
                  isCurrent && 'bg-[#1E3A8A] text-white',
                  isDone && 'bg-emerald-600 text-white',
                  !isCurrent && !isDone && 'bg-slate-100 text-slate-500',
                )}
              >
                {isDone ? <Check className="h-4 w-4" /> : item.id}
              </span>
              <div className="min-w-0">
                <p
                  className={cn(
                    'truncate text-sm font-bold',
                    isCurrent ? 'text-[#1E3A8A]' : 'text-slate-900',
                  )}
                >
                  {item.title}
                </p>
                <p className="truncate text-[11px] text-slate-500">{item.sub}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* STEP 1: INFO KEGIATAN */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Langkah 1 — Informasi Dasar Kegiatan</CardTitle>
            <CardDescription>
              Lengkapi identitas kegiatan yang akan ditampilkan pada lembar pengesahan dan agenda
              kampus.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="wiz-title" required>
                Judul Kegiatan
              </Label>
              <Input
                id="wiz-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Seminar Nasional Rekayasa Perangkat Lunak 2027"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wiz-desc" required>
                Deskripsi Singkat &amp; Tujuan Kegiatan
              </Label>
              <Textarea
                id="wiz-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="wiz-mode" required>
                  Mode Pelaksanaan
                </Label>
                <SelectField
                  id="wiz-mode"
                  value={eventMode}
                  onChange={(e) =>
                    setEventMode(e.target.value as 'OFFLINE' | 'ONLINE' | 'HYBRID')
                  }
                >
                  <option value="OFFLINE">Luring (Offline — Menggunakan Gedung)</option>
                  <option value="HYBRID">Hybrid (Gedung + Daring)</option>
                  <option value="ONLINE">Daring Penuh (Tanpa Gedung)</option>
                </SelectField>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="wiz-participants" required>
                  Estimasi Jumlah Peserta
                </Label>
                <Input
                  id="wiz-participants"
                  type="number"
                  min={1}
                  value={targetParticipants}
                  onChange={(e) => setTargetParticipants(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Organisasi Pengaju</Label>
                <Input value="Himpunan Mahasiswa Sistem Informasi (HIMSI)" disabled />
              </div>
            </div>

            {(eventMode === 'ONLINE' || eventMode === 'HYBRID') && (
              <div className="space-y-1.5">
                <Label htmlFor="wiz-link" required>
                  Tautan Rapat Daring (Zoom / Google Meet)
                </Label>
                <Input
                  id="wiz-link"
                  value={onlineLink}
                  onChange={(e) => setOnlineLink(e.target.value)}
                  placeholder="https://zoom.us/j/..."
                />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* STEP 2: JADWAL & GEDUNG */}
      {step === 2 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Langkah 2 — Pilih Jadwal &amp; Slot Gedung Anti-Bentrok</CardTitle>
              <CardDescription>
                {eventMode === 'ONLINE'
                  ? 'Mode Daring penuh tidak memerlukan penguncian ruangan fisik. Tentukan tanggal dan jam pelaksanaan.'
                  : 'Pilih tanggal dan slot jam kosong pada gedung Fasilkom Unsri. Slot akan langsung dikunci HOLD saat dikirim.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {eventMode === 'ONLINE' ? (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label required>Tanggal Kegiatan</Label>
                    <Input
                      type="date"
                      value={slot.date}
                      onChange={(e) => setSlot({ ...slot, date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label required>Jam Mulai</Label>
                    <Input type="time" defaultValue="09:00" />
                  </div>
                  <div className="space-y-1.5">
                    <Label required>Jam Selesai</Label>
                    <Input type="time" defaultValue="12:00" />
                  </div>
                </div>
              ) : (
                <VenueSlotPicker value={slot} onChange={setSlot} />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Ringkasan Susunan Acara (Rundown)</CardTitle>
                <CardDescription>
                  Membantu Dosen Pembina, BEM, dan Dekanat meninjau kesesuaian durasi pemakaian
                  ruangan.
                </CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={addRundownRow}>
                <Plus className="h-3.5 w-3.5" />
                Tambah Sesi
              </Button>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {rundown.map((row, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-12">
                  <Input
                    className="sm:col-span-3"
                    value={row.time}
                    onChange={(e) =>
                      setRundown((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, time: e.target.value } : r)),
                      )
                    }
                    placeholder="08.00 – 09.00"
                  />
                  <Input
                    className="sm:col-span-5"
                    value={row.activity}
                    onChange={(e) =>
                      setRundown((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, activity: e.target.value } : r)),
                      )
                    }
                    placeholder="Nama sesi / kegiatan"
                  />
                  <Input
                    className="sm:col-span-3"
                    value={row.pic}
                    onChange={(e) =>
                      setRundown((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, pic: e.target.value } : r)),
                      )
                    }
                    placeholder="Penanggung jawab"
                  />
                  <div className="flex items-center justify-end sm:col-span-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeRundownRow(idx)}
                      disabled={rundown.length <= 1}
                      title="Hapus baris"
                    >
                      <Trash2 className="h-4 w-4 text-slate-400 hover:text-red-600" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* STEP 3: UNGGAH PROPOSAL PDF */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Langkah 3 — Unggah Berkas Proposal Kegiatan (PDF)</CardTitle>
            <CardDescription>
              Seluruh lampiran proposal (termasuk susunan panitia dan rencana anggaran di dalamnya)
              digabung ke dalam satu berkas PDF maksimal 10 MB.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {mode === 'revision' && (
              <div className="rounded-[10px] border border-slate-200 bg-slate-50 p-3.5 text-xs">
                <p className="font-bold text-slate-700">Versi Sebelumnya Tersimpan di Arsip:</p>
                <p className="mt-1 flex items-center gap-2 text-slate-600">
                  <FileText className="h-4 w-4 text-[#1E3A8A]" />
                  <span>
                    v1 ·{' '}
                    {initialSubmission?.documents[0]?.fileName ??
                      'Proposal-Career-Fair-HIMSI-v1.pdf'}
                  </span>
                </p>
              </div>
            )}

            <FileDropzone
              label={
                mode === 'revision'
                  ? 'Unggah Proposal Revisi Terbaru (v2 · PDF)'
                  : 'Berkas Proposal Kegiatan (PDF)'
              }
              hint="Hanya berkas PDF · Maksimal 10 MB (uji dengan memilih file non-PDF untuk melihat pesan validasi)"
              defaultFileName={
                mode === 'revision' ? undefined : 'Proposal-Semnas-AI-Cloud-HIMSI-v1.pdf'
              }
              defaultFileSize={mode === 'revision' ? undefined : '2,35 MB'}
            />

            <div className="space-y-1.5">
              <Label htmlFor="ver-note">
                {mode === 'revision' ? 'Ringkasan Perubahan Revisi' : 'Catatan untuk Penelaah (Opsional)'}
              </Label>
              <Textarea
                id="ver-note"
                value={versionNote}
                onChange={(e) => setVersionNote(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex items-start gap-2.5 rounded-[10px] border border-blue-200 bg-blue-50/60 p-3.5 text-xs text-slate-700">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A8A]" />
              <span>
                Lembar Pengesahan Digital beserta QR verifikasi akan ditambahkan otomatis oleh
                sistem pada halaman terakhir PDF begitu Dosen Pembina, BEM, dan Dekanat membubuhkan
                tanda tangan digital.
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* STEP 4: PRATINJAU & KIRIM */}
      {step === 4 && (
        <Card>
          <CardHeader>
            <CardTitle>Langkah 4 — Pratinjau &amp; Konfirmasi Pengajuan</CardTitle>
            <CardDescription>
              Periksa kembali seluruh data sebelum dikirim ke tahap penelaahan.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 rounded-[12px] border border-slate-200 bg-slate-50/70 p-4 text-sm sm:grid-cols-2">
              <div className="sm:col-span-2">
                <p className="text-xs text-slate-500">Judul Kegiatan</p>
                <p className="font-extrabold text-slate-900">{title}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Organisasi Pengaju</p>
                <p className="font-semibold text-slate-800">HIMSI · Fasilkom Unsri</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Mode &amp; Estimasi Peserta</p>
                <p className="font-semibold text-slate-800">
                  {eventMode} · {targetParticipants} Peserta
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Jadwal &amp; Gedung</p>
                <p className="inline-flex items-center gap-1.5 font-bold text-[#1E3A8A]">
                  <CalendarDays className="h-4 w-4" />
                  {slot.date} · {String(slot.startHour).padStart(2, '0')}.00–
                  {String(slot.endHour).padStart(2, '0')}.00 WIB
                </p>
                <p className="text-xs text-slate-600">
                  {eventMode === 'ONLINE' ? 'Daring Penuh' : slot.venueName}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Tujuan Tahap Berikutnya</p>
                <p className="font-bold text-emerald-700">
                  {mode === 'revision'
                    ? `Kembali ke ${initialSubmission?.latestRevisionNote?.stage ?? 'BEM'} (Tinjau Ulang)`
                    : 'Dosen Pembina (Gabriel Ekoputra H. C., M.Kom.)'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-[10px] border border-blue-200 bg-blue-50/60 p-4">
              <Checkbox
                id="wiz-confirm"
                checked={confirmed}
                onCheckedChange={(v) => setConfirmed(Boolean(v))}
                className="mt-0.5"
              />
              <label htmlFor="wiz-confirm" className="cursor-pointer text-xs leading-relaxed text-slate-700">
                Saya menyatakan data kegiatan dan berkas PDF proposal sudah benar. Saya memahami
                bahwa slot gedung terpilih akan dikunci berstatus <strong>HOLD</strong> selama
                proses penelaahan dan otomatis dilepas apabila dibatalkan atau melewati batas waktu
                revisi 14 hari.
              </label>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur lg:left-[264px]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
            >
              <ArrowLeft className="h-4 w-4" />
              Sebelumnya
            </Button>
            <Button variant="ghost" onClick={handleSaveDraft}>
              <Save className="h-4 w-4" />
              Simpan Draft
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => toast.info(previewToastMessage('Pratinjau berkas proposal'))}
              className="hidden sm:inline-flex"
            >
              <Eye className="h-4 w-4" />
              Pratinjau Berkas
            </Button>
            {step < 4 ? (
              <Button variant="primary" onClick={() => setStep((s) => Math.min(4, s + 1))}>
                Lanjut Langkah {step + 1}
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                variant="success"
                onClick={handleSubmitFinal}
                disabled={outsidePeriodPreview}
              >
                {mode === 'revision' ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Kirim Ulang Revisi
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Kirim ke Dosen Pembina
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
