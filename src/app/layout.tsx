import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import { RolePreviewProvider } from '@/components/providers/role-preview-provider';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'SiPENA — Pemberkasan & Penjadwalan Event Fasilkom Unsri',
    template: '%s | SiPENA Fasilkom Unsri',
  },
  description:
    'Sistem Pemberkasan Proposal, LPJ/SPJ, Tanda Tangan Digital, dan Penjadwalan Gedung Anti-Bentrok ORMAWA/UKM Fakultas Ilmu Komputer Universitas Sriwijaya.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen font-sans">
        <RolePreviewProvider>
          {children}
          <Toaster position="bottom-right" richColors closeButton />
        </RolePreviewProvider>
      </body>
    </html>
  );
}
