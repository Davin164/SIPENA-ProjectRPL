'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AlertTriangle, ArrowLeft, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SubmissionWizard } from '@/features/submissions/submission-wizard';
import type { SubmissionItem } from '@/types/sipena';

export default function EditSubmissionPage() {
  const params = useParams<{ id: string }>();
  const [submission, setSubmission] = useState<SubmissionItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!params.id) return;
    let active = true;
    fetch(`/api/submissions/${encodeURIComponent(params.id)}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok || !data.submission) {
          setErrorMsg(data.error ?? 'Pengajuan tidak ditemukan');
          return;
        }
        setSubmission(data.submission);
      })
      .catch(() => {
        if (active) setErrorMsg('Gagal memuat data pengajuan');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="mr-2 h-6 w-6 animate-spin text-[#1E3A8A]" />
        <span className="text-sm font-medium">Memuat data revisi...</span>
      </div>
    );
  }

  if (!submission) {
    return (
      <Card className="mx-auto max-w-lg border-red-200 bg-red-50/40 text-center">
        <CardContent className="p-8">
          <AlertTriangle className="mx-auto h-10 w-10 text-red-600" />
          <h1 className="mt-3 text-lg font-extrabold text-red-900">Berkas Tidak Ditemukan</h1>
          <p className="mt-1 text-sm text-red-700">{errorMsg}</p>
          <Button variant="outline" className="mt-5" asChild>
            <Link href="/pengajuan">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Pengajuan Saya
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return <SubmissionWizard mode="revision" initialSubmission={submission} />;
}
