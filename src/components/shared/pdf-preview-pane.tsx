'use client';

import {
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { QrSignatureStamp } from '@/components/shared/qr-signature-stamp';
import { Button } from '@/components/ui/button';
import { SelectField } from '@/components/ui/input';
import { previewToastMessage } from '@/lib/utils';

export function PdfPreviewPane({
  fileName,
  title,
  organizationName,
  code,
  versions,
  signatures,
}: {
  fileName: string;
  title: string;
  organizationName: string;
  code: string;
  versions?: Array<{ id: string; label: string }>;
  signatures?: Array<{
    id?: string;
    stage: string;
    signerName: string;
    signerTitle: string;
    signedAt: string;
    sha256?: string;
  }>;
}) {
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const totalPages = signatures && signatures.length > 0 ? 3 : 2;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[12px] border border-slate-200 bg-slate-100">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          {versions && versions.length > 0 ? (
            <SelectField className="h-8 w-auto max-w-[230px] text-xs font-semibold">
              {versions.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </SelectField>
          ) : (
            <span className="truncate text-xs font-semibold text-slate-700">{fileName}</span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="px-1.5 font-mono text-xs text-slate-600">
            {page} / {totalPages}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <div className="mx-1 h-4 w-px bg-slate-200" />
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setZoom((z) => Math.max(75, z - 10))}
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="w-10 text-center font-mono text-xs text-slate-600">{zoom}%</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setZoom((z) => Math.min(130, z + 10))}
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => toast.info(previewToastMessage('Unduh PDF'))}
            title="Unduh berkas"
          >
            <Download className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => toast.info(previewToastMessage('Mode layar penuh'))}
            title="Layar penuh"
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Simulated A4 Paper */}
      <div className="flex-1 overflow-auto p-4 sm:p-6">
        <div
          style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
          className="mx-auto min-h-[620px] max-w-[600px] rounded bg-white p-8 shadow-md transition-transform"
        >
          {page === 1 && (
            <div className="space-y-6">
              <div className="border-b-2 border-[#1E3A8A] pb-4 text-center">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#1E3A8A]">
                  Universitas Sriwijaya · Fakultas Ilmu Komputer
                </p>
                <p className="mt-1 text-xs font-medium text-slate-500">{organizationName}</p>
                <h2 className="mt-4 text-lg font-extrabold text-slate-900">
                  PROPOSAL KEGIATAN KEMAHASISWAAN
                </h2>
                <p className="mt-1 font-mono text-xs text-slate-500">Nomor Berkas: {code}</p>
              </div>
              <div className="space-y-3 text-sm leading-relaxed text-slate-700">
                <p className="font-bold text-slate-900">{title}</p>
                <p>
                  <strong>I. Latar Belakang</strong> — Kegiatan ini diselenggarakan guna
                  meningkatkan kompetensi akademik, kepemimpinan, dan kolaborasi mahasiswa di
                  lingkungan Fakultas Ilmu Komputer Universitas Sriwijaya pada Tahun Akademik
                  2026/2027.
                </p>
                <p>
                  <strong>II. Tujuan Kegiatan</strong> — Memberikan wawasan praktis industri
                  teknologi informasi serta wadah pengembangan kreativitas anggota ORMAWA/UKM.
                </p>
                <div className="rounded-lg bg-slate-50 p-4 text-xs text-slate-600">
                  <p className="font-bold text-slate-800">Ringkasan Lampiran Proposal:</p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4">
                    <li>Susunan Kepanitiaan &amp; Penanggung Jawab</li>
                    <li>Rencana Jadwal &amp; Susunan Acara (Rundown)</li>
                    <li>Rencana Anggaran Biaya (terlampir di dalam PDF)</li>
                  </ul>
                </div>
              </div>
              <p className="pt-8 text-right text-xs text-slate-400">Halaman 1 dari {totalPages}</p>
            </div>
          )}

          {page === 2 && (
            <div className="space-y-5 text-sm text-slate-700">
              <h3 className="border-b border-slate-200 pb-2 text-base font-bold text-slate-900">
                Susunan Panitia &amp; Rincian Pelaksanaan
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Seluruh jadwal ruangan dan waktu telah disesuaikan dengan ketersediaan gedung
                Fasilkom Unsri melalui SiPENA agar tidak bentrok dengan kegiatan ORMAWA/UKM lain.
              </p>
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Jabatan</th>
                      <th className="px-3 py-2">Penanggung Jawab</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="px-3 py-2 font-medium">Ketua Pelaksana</td>
                      <td className="px-3 py-2">Adelia Innaa Pertiwi</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium">Sekretaris</td>
                      <td className="px-3 py-2">Allysa Aqilah Putri</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium">Koordinator Acara</td>
                      <td className="px-3 py-2">Elda Mutiara</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="pt-20 text-right text-xs text-slate-400">Halaman 2 dari {totalPages}</p>
            </div>
          )}

          {page === 3 && (
            <div className="space-y-4">
              <div className="border-b-2 border-[#1E3A8A] pb-3">
                <p className="text-base font-extrabold text-[#1E3A8A]">LEMBAR PENGESAHAN DIGITAL</p>
                <p className="text-xs text-slate-500">
                  Fakultas Ilmu Komputer — Universitas Sriwijaya (Stempel TTD QR Terverifikasi)
                </p>
              </div>
              <div className="space-y-3">
                {(signatures ?? []).map((sig, idx) => (
                  <QrSignatureStamp
                    key={`${sig.stage}-${idx}`}
                    signatureId={sig.id ?? '33333333-3333-4333-8333-333333333333'}
                    stageLabel={
                      sig.stage === 'DEKANAT_PROPOSAL' ? 'Dekanat (Final)' : sig.stage
                    }
                    signerName={sig.signerName}
                    signerTitle={sig.signerTitle}
                    signedAt={sig.signedAt}
                    sha256={sig.sha256}
                    compact
                    showVerifyLink
                  />
                ))}
              </div>
              <p className="pt-2 text-center text-[10px] text-slate-400">
                Pindai QR di atas menggunakan kamera ponsel untuk memeriksa keaslian dokumen pada
                portal verifikasi SiPENA.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
