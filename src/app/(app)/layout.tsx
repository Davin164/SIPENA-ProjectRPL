import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/app-shell';

export default function AppAreaLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
