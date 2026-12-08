'use client';

import { useParams } from 'next/navigation';
import { SubmissionWizard } from '@/features/submissions/submission-wizard';
import { SAMPLE_SUBMISSIONS } from '@/lib/sample-data';

export default function EditSubmissionPage() {
  const params = useParams<{ id: string }>();
  const found =
    SAMPLE_SUBMISSIONS.find((s) => s.id === params.id) ??
    SAMPLE_SUBMISSIONS.find((s) => s.status.startsWith('REVISI_')) ??
    SAMPLE_SUBMISSIONS[2];

  return <SubmissionWizard mode="revision" initialSubmission={found} />;
}
