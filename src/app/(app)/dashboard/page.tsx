'use client';

import { useRolePreview } from '@/components/providers/role-preview-provider';
import { BemDashboard } from '@/features/dashboard/bem-dashboard';
import { DekanatDashboard } from '@/features/dashboard/dekanat-dashboard';
import { OrmawaDashboard } from '@/features/dashboard/ormawa-dashboard';
import { PembinaDashboard } from '@/features/dashboard/pembina-dashboard';

export default function DashboardPage() {
  const { role } = useRolePreview();

  if (role === 'PEMBINA') return <PembinaDashboard />;
  if (role === 'BEM') return <BemDashboard />;
  if (role === 'DEKANAT') return <DekanatDashboard />;
  return <OrmawaDashboard />;
}
