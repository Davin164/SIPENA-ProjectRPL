'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  FileText,
  Info,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useRolePreview } from '@/components/providers/role-preview-provider';
import { ConflictDialog } from '@/components/shared/dialogs';
import { FileDropzone, type UploadedFileMeta } from '@/components/shared/file-dropzone';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, SelectField, Textarea } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/toggle-controls';
import { VenueSlotPicker, type SelectedSlotValue } from '@/features/schedule/venue-slot-picker';
import {
  SAMPLE_VENUES,
  SAMPLE_VENUE_SLOTS,
  type SampleSubmission,
  type SampleVenue,
  type SampleVenueSlot,
} from '@/lib/sample-data';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { cn } from '@/lib/utils';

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
  const { user, backendConfigured, isAuthenticated } = useRolePreview();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [venues, setVenues] = useState<SampleVenue[]>(SAMPLE_VENUES);
  const [slots, setSlots] = useState<SampleVenueSlot[]>(SAMPLE_VENUE_SLOTS);
  const [activeSlotConflict, setActiveSlotConflict] = useState<SampleVenueSlot | null>(null);
  const [serverConflict, setServerConflict] = useState<{
    venueName: string;
    requestedTime: string;
    conflictTitle: string;
    conflictOrg: string;
    conflictTime: string;
  } | null>(null);

  // Form state
  const [title, setTitle] = useState(initialSubmission?.title ?? '');
  const [description, setDescription] = useState(initialSubmission?.description ?? '');
  const [category, setCategory] = useState('Seminar');
  const [targetParticipants, setTargetParticipants] = useState(
    String(initialSubmission?.targetParticipants ?? 60),
  );
  const [eventMode, setEventMode] = useState<'OFFLINE' | 'ONLINE' | 'HYBRID'>(
    initialSubmission?.eventMode ?? 'OFFLINE',
  );
  const [onlineLink, setOnlineLink] = useState(initialSubmission?.onlineLink ?? '');
  const [onlineStart, setOnlineStart] = useState('09:00');
  const [onlineEnd, setOnlineEnd] = useState('12:00');
  const [slot, setSlot] = useState<SelectedSlotValue>({
    date: '2026-12-18',
    venueId: SAMPLE_VENUES[2]?.id ?? 'ven-3',
    venueName: SAMPLE_VENUES[2]?.name ?? 'Ruang Seminar Lantai 2',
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
  const [uploadedDoc, setUploadedDoc] = useState<UploadedFileMeta | null>(null);
  const [versionNote, setVersionNote] = useState(
    mode === 'revision' ? '' : 'Proposal kegiatan dilengkapi susunan panitia dan rancangan acara.',
  );
  const [confirmed, setConfirmed] = useState(false);

  // Load live venues & slots from Supabase when authenticated
  useEffect(() => {
    if (!backendConfigured || !isAuthenticated) return;
    fetch('/api/calendar')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.venues?.length) {
          setVenues(data.venues);
          setSlot((prev) => ({
            ...prev,
            venueId: data.venues[0].id,
            venueName: data.venues[0].name,
          }));
        }
        if (Array.isArray(data?.slots)) {
          setSlots(
            data.slots.map(
              (s: {
                id: string;
                venueId: string;
                venueName: string;
                startAt: string;
                endAt: string;
                slotType: 'HOLD' | 'CONFIRMED' | 'BLOCK' | 'RELEASED';
                title: string;
                organizationShort: string;
                submissionId: string | null;
              }) => {
                const start = new Date(s.startAt);
                const end = new Date(s.endAt);
                const date = start.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
                const startHour = Number(
                  start.toLocaleTimeString('en-GB', {
                    hour: '2-digit',
                    hour12: false,
                    timeZone: 'Asia/Jakarta',
                  }),
                );
                const endHour = Number(
                  end.toLocaleTimeString('en-GB', {
                    hour: '2-digit',
                    hour12: false,
                    timeZone: 'Asia/Jakarta',
                  }),
                );
                return {
                  id: s.id,
                  venueId: s.venueId,
                  venueName: s.venueName,
                  date,
                  startHour,
                  endHour,
                  timeLabel: `${String(startHour).padStart(2, '0')}.00 – ${String(endHour).padStart(2, '0')}.00 WIB`,
                  status: s.slotType,
                  title: s.title,
                  organizationShort: s.organizationShort,
                  submissionId: s.submissionId ?? undefined,
                };
              },
            ),
          );
        }
      })
      .catch(() => undefined);
  }, [backendConfigured, isAuthenticated]);

  const selectedVenue = venues.find((v) => v.id === slot.venueId);
  const participantsNum = Number(targetParticipants) || 0;

  const validateStep = (targetStep: number): boolean => {
    if (targetStep >= 2) {
      if (title.trim().length < 5) {
        toast.error('Judul kegiatan wajib diisi minimal 5 karakter');
        setStep(1);
        return false;
      }
      if (description.trim().length < 10) {
        toast.error('Deskripsi kegiatan wajib diisi minimal 10 karakter');
        setStep(1);
        return false;
      }
      if (participantsNum < 1) {
        toast.error('Estimasi jumlah peserta wajib minimal 1 orang');
        setStep(1);
        return false;
      }
      if ((eventMode === 'ONLINE' || eventMode === 'HYBRID') && !onlineLink.trim().startsWith('http')) {
        toast.error('Tautan rapat daring wajib diawali https://');
        setStep(1);
        return false;
      }
    }

    if (targetStep >= 3) {
      if (eventMode === 'ONLINE') {
        if (onlineEnd <= onlineStart) {
          toast.error('Jam selesai harus lebih besar dari jam mulai');
          setStep(2);
          return false;
        }
      } else {
        if (slot.endHour <= slot.startHour) {
          toast.error('Jam selesai harus lebih besar dari jam mulai');
          setStep(2);
          return false;
        }
        if (activeSlotConflict) {
          toast.error(SYSTEM_MESSAGES.SCHEDULE_CONFLICT);
          setStep(2);
          return false;
        }
        if (selectedVenue && participantsNum > selectedVenue.capacity) {
          toast.error(
            `Target peserta (${participantsNum} orang) melebihi kapasitas ${selectedVenue.name} (${selectedVenue.capacity} orang). Pilih gedung lebih besar.`,
          );
          setStep(2);
          return false;
        }
      }

      const validRundown = rundown.every(
        (r) => r.time.trim() && r.activity.trim() && r.pic.trim(),
      );
      if (!validRundown || rundown.length === 0) {
        toast.error('Lengkapi seluruh kolom susunan acara (waktu, kegiatan, dan PIC)');
        setStep(2);
        return false;
      }
    }

    if (targetStep >= 4) {
      if (!uploadedDoc) {
        toast.error('Unggah berkas Proposal PDF (maks. 10 MB) terlebih dahulu');
        setStep(3);
        return false;
      }
      if (mode === 'revision' && versionNote.trim().length < 5) {
        toast.error('Ringkasan perubahan revisi wajib diisi minimal 5 karakter');
        setStep(3);
        return false;
      }
    }

    return true;
  };

  const handleStepNav = (nextStep: number) => {
    if (nextStep > step && !validateStep(nextStep)) return;
    setStep(nextStep);
  };

  const addRundownRow = () => {
    setRundown((prev) => [...prev, { time: '17.00 – 17.30', activity: '', pic: '' }]);
  };

  const removeRundownRow = (idx: number) => {
    setRundown((prev) => prev.filter((_, i) => i !== idx));
  };

  const submitToBackend = async (asDraft: boolean) => {
    if (!asDraft) {
      if (!validateStep(4)) return;
      if (!confirmed) {
        toast.error('Centang persetujuan penguncian slot terlebih dahulu');
        return;
      }
    } else if (title.trim().length < 5) {
      toast.error('Isi judul kegiatan minimal 5 karakter sebelum menyimpan draft');
      return;
    }

    if (!backendConfigured || !isAuthenticated) {
      toast.success(
        asDraft
          ? 'Draft pengajuan disimpan'
          : mode === 'revision'
            ? 'Revisi proposal berhasil dikirim ulang'
            : 'Pengajuan dikirim ke Dosen Pembina & slot dikunci HOLD',
      );
      router.push(initialSubmission ? `/pengajuan/${initialSubmission.id}` : '/pengajuan');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'revision' && initialSubmission) {
        const res = await fetch(`/api/submissions/${initialSubmission.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'REVISE',
            title: title.trim(),
            description: description.trim(),
            proposalFileName: uploadedDoc!.fileName,
            proposalFileSizeBytes: uploadedDoc!.fileSizeBytes,
            proposalSha256: uploadedDoc!.sha256,
            proposalStoragePath: uploadedDoc!.storagePath,
            revisionSummary: versionNote.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error ?? 'Gagal mengirim revisi');
          return;
        }
        toast.success('Revisi proposal terbaru berhasil dikirim ulang');
        router.push(`/pengajuan/${initialSubmission.id}`);
        return;
      }

      const startTime =
        eventMode === 'ONLINE'
          ? onlineStart
          : `${String(slot.startHour).padStart(2, '0')}:00`;
      const endTime =
        eventMode === 'ONLINE'
          ? onlineEnd
          : `${String(slot.endHour).padStart(2, '0')}:00`;

      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || 'Draft proposal kegiatan ORMAWA',
          category,
          eventMode,
          onlineLink: onlineLink.trim(),
          targetParticipants: participantsNum,
          venueId: eventMode === 'ONLINE' ? null : slot.venueId,
          eventDate: slot.date,
          startTime,
          endTime,
          rundown,
          proposalFileName: uploadedDoc?.fileName ?? 'draft-proposal.pdf',
          proposalFileSizeBytes: uploadedDoc?.fileSizeBytes ?? 1024,
          proposalSha256:
            uploadedDoc?.sha256 ??
            '0000000000000000000000000000000000000000000000000000000000000000',
          proposalStoragePath: uploadedDoc?.storagePath ?? null,
          asDraft,
        }),
      });

      const data = await res.json();
      if (res.status === 409 && data.code === 'SLOT_CONFLICT') {
        setServerConflict({
          venueName: data.conflict?.venueName ?? slot.venueName,
          requestedTime: `${slot.date} · ${startTime}–${endTime} WIB`,
          conflictTitle: data.conflict?.title ?? 'Kegiatan ORMAWA lain',
          conflictOrg: 'Terjadwal',
          conflictTime: data.conflict?.timeLabel ?? '',
        });
        setStep(2);
        return;
      }

      if (!res.ok) {
        toast.error(data.error ?? 'Gagal menyimpan pengajuan');
        return;
      }

      toast.success(
        asDraft
          ? 'Draft pengajuan tersimpan di database'
          : 'Pengajuan dikirim ke Dosen Pembina & slot ruangan dikunci (HOLD)',
      );
      router.push(`/pengajuan/${data.submission.id}`);
    } catch {
      toast.error('Terjadi kesalahan jaringan saat mengirim pengajuan');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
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
            ? `Perbaiki & Unggah Revisi (${initialSubmission?.code ?? ''})`
            : 'Ajukan Event Baru'
        }
        description={
          mode === 'revision'
            ? 'Unggah versi PDF terbaru sesuai catatan penelaah. Slot gedung HOLD Anda tetap aman selama masa revisi.'
            : 'Lengkapi 4 langkah berikut untuk mengunci jadwal gedung anti-bentrok dan mengirimkan proposal ke Dosen Pembina.'
        }
        badge={
          <Badge variant={mode === 'revision' ? 'warning' : 'primary'}>
            {mode === 'revision' ? 'Mode Revisi Berversi' : 'Periode TA 2026/2027 Aktif'}
          </Badge>
        }
      />

      {/* Revision Banner */}
      {mode === 'revision' && initialSubmission?.latestRevisionNote && (
        <div className="rounded-[12px] border border-amber-300 bg-amber-50/90 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
              <RotateCcw className="h-4 w-4 text-amber-700" />
              Catatan Revisi dari {initialSubmission.latestRevisionNote.stage} (
              {initialSubmission.latestRevisionNote.reviewer})
            </div>
            {initialSubmission.revisionDeadlineDays !== undefined && (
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
              onClick={() => handleStepNav(item.id)}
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
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-2">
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
                <Label htmlFor="wiz-cat">Kategori Acara</Label>
                <SelectField
                  id="wiz-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="Seminar">Seminar</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Pelatihan">Pelatihan</option>
                  <option value="Kompetisi">Kompetisi</option>
                  <option value="Pameran">Pameran / Expo</option>
                  <option value="Kuliah Umum">Kuliah Umum</option>
                </SelectField>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wiz-desc" required>
                Deskripsi Singkat &amp; Tujuan Kegiatan
              </Label>
              <Textarea
                id="wiz-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan latar belakang, tujuan, dan sasaran peserta kegiatan minimal 10 karakter..."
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
                  max={5000}
                  value={targetParticipants}
                  onChange={(e) => setTargetParticipants(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Organisasi Pengaju</Label>
                <Input value={user.organizationName ?? 'ORMAWA Fasilkom Unsri'} disabled />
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
                  placeholder="https://meet.google.com/..."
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
            <CardContent className="space-y-4">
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
                    <Input
                      type="time"
                      value={onlineStart}
                      onChange={(e) => setOnlineStart(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label required>Jam Selesai</Label>
                    <Input
                      type="time"
                      value={onlineEnd}
                      onChange={(e) => setOnlineEnd(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <>
                  {selectedVenue && participantsNum > selectedVenue.capacity && (
                    <div className="rounded-[10px] border border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-800">
                      Kapasitas terlampaui: Target peserta ({participantsNum} orang) melebihi
                      kapasitas {selectedVenue.name} ({selectedVenue.capacity} orang). Silakan pilih
                      gedung berkapasitas lebih besar.
                    </div>
                  )}
                  <VenueSlotPicker
                    value={slot}
                    onChange={setSlot}
                    venues={venues}
                    slots={slots}
                    onConflictChange={setActiveSlotConflict}
                  />
                </>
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
              Seluruh lampiran proposal (susunan panitia &amp; rencana anggaran) digabung dalam satu
              berkas PDF maksimal 10 MB.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {mode === 'revision' && initialSubmission?.documents[0] && (
              <div className="rounded-[10px] border border-slate-200 bg-slate-50 p-3.5 text-xs">
                <p className="font-bold text-slate-700">Versi Sebelumnya Tersimpan di Arsip:</p>
                <p className="mt-1 flex items-center gap-2 text-slate-600">
                  <FileText className="h-4 w-4 text-[#1E3A8A]" />
                  <span>
                    v{initialSubmission.documents[0].version} ·{' '}
                    {initialSubmission.documents[0].fileName}
                  </span>
                </p>
              </div>
            )}

            <FileDropzone
              label={
                mode === 'revision'
                  ? 'Unggah Proposal Revisi Terbaru (PDF Wajib)'
                  : 'Berkas Proposal Kegiatan (PDF Wajib)'
              }
              hint="Hanya berkas PDF · Maksimal 10 MB · Hash SHA-256 dihitung otomatis"
              uploadType="PROPOSAL"
              onFileSelected={setUploadedDoc}
            />

            <div className="space-y-1.5">
              <Label htmlFor="ver-note" required={mode === 'revision'}>
                {mode === 'revision'
                  ? 'Ringkasan Perubahan Revisi'
                  : 'Catatan untuk Penelaah (Opsional)'}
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
                Lembar Pengesahan Digital beserta Stempel TTD QR verifikasi akan ditambahkan
                otomatis saat Dosen Pembina, BEM, dan Dekanat mengesahkan berkas ini.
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
                <p className="font-semibold text-slate-800">
                  {user.organizationName ?? 'ORMAWA Fasilkom Unsri'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Mode &amp; Estimasi Peserta</p>
                <p className="font-semibold text-slate-800">
                  {eventMode} · {participantsNum} Peserta
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Jadwal &amp; Gedung</p>
                <p className="inline-flex items-center gap-1.5 font-bold text-[#1E3A8A]">
                  <CalendarDays className="h-4 w-4" />
                  {slot.date} ·{' '}
                  {eventMode === 'ONLINE'
                    ? `${onlineStart}–${onlineEnd} WIB`
                    : `${String(slot.startHour).padStart(2, '0')}.00–${String(slot.endHour).padStart(2, '0')}.00 WIB`}
                </p>
                <p className="text-xs text-slate-600">
                  {eventMode === 'ONLINE' ? 'Daring Penuh' : slot.venueName}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Berkas Proposal PDF</p>
                <p className="truncate font-semibold text-emerald-700">
                  {uploadedDoc?.fileName ?? 'Belum diunggah'}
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
              <label
                htmlFor="wiz-confirm"
                className="cursor-pointer text-xs leading-relaxed text-slate-700"
              >
                Saya menyatakan data kegiatan dan berkas PDF proposal sudah benar. Slot gedung
                terpilih akan dikunci berstatus <strong>HOLD</strong> selama proses penelaahan dan
                otomatis dilepas apabila dibatalkan atau melewati batas revisi 14 hari.
              </label>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sticky Bottom Action Bar (aligned inside main container — fixes QA BUG-07!) */}
      <div className="sticky bottom-0 z-20 -mx-4 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1 || submitting}
            >
              <ArrowLeft className="h-4 w-4" />
              Sebelumnya
            </Button>
            {mode === 'create' && (
              <Button
                variant="ghost"
                onClick={() => void submitToBackend(true)}
                disabled={submitting}
              >
                <Save className="h-4 w-4" />
                Simpan Draft
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {step < 4 ? (
              <Button variant="primary" onClick={() => handleStepNav(step + 1)}>
                Lanjut Langkah {step + 1}
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                variant="success"
                onClick={() => void submitToBackend(false)}
                disabled={submitting}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : mode === 'revision' ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {mode === 'revision' ? 'Kirim Ulang Revisi' : 'Kirim ke Dosen Pembina'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Server-side Atomic 409 Conflict Dialog */}
      {serverConflict && (
        <ConflictDialog
          open={!!serverConflict}
          onOpenChange={(open) => !open && setServerConflict(null)}
          venueName={serverConflict.venueName}
          requestedTime={serverConflict.requestedTime}
          conflictTitle={serverConflict.conflictTitle}
          conflictOrg={serverConflict.conflictOrg}
          conflictTime={serverConflict.conflictTime}
        />
      )}
    </div>
  );
}
