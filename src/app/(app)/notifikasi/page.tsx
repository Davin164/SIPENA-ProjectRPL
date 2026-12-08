'use client';

import Link from 'next/link';
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  ClipboardCheck,
  FolderCheck,
  RotateCcw,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SAMPLE_NOTIFICATIONS } from '@/lib/sample-data';
import { cn } from '@/lib/utils';

type NotifTab = 'ALL' | 'UNREAD' | 'REVISION' | 'APPROVAL';

export default function NotificationsPage() {
  const [items, setItems] = useState(SAMPLE_NOTIFICATIONS);
  const [tab, setTab] = useState<NotifTab>('ALL');

  const unreadCount = items.filter((n) => !n.isRead).length;

  const filtered = useMemo(() => {
    return items.filter((n) => {
      if (tab === 'UNREAD') return !n.isRead;
      if (tab === 'REVISION') return n.type === 'REVISION' || n.type === 'REMINDER';
      if (tab === 'APPROVAL') return n.type === 'APPROVAL' || n.type === 'REVIEW_REQUEST';
      return true;
    });
  }, [items, tab]);

  const markRead = (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    toast.success('Semua notifikasi ditandai sudah dibaca (pratinjau UI)');
  };

  const getIcon = (type: string) => {
    if (type === 'APPROVAL') return <CheckCircle2 className="h-5 w-5 text-emerald-600" />;
    if (type === 'REVISION') return <RotateCcw className="h-5 w-5 text-amber-600" />;
    if (type === 'LPJ_SPJ') return <FolderCheck className="h-5 w-5 text-violet-600" />;
    return <ClipboardCheck className="h-5 w-5 text-[#1E3A8A]" />;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pusat Notifikasi"
        description="Pemberitahuan perpindahan tahap pengajuan, permintaan revisi, pengesahan TTD, dan tenggat LPJ/SPJ."
        badge={<Badge variant="primary">{unreadCount} Belum Dibaca</Badge>}
        actions={
          <Button variant="outline" onClick={markAllRead} disabled={unreadCount === 0}>
            <CheckCheck className="h-4 w-4" />
            Tandai Semua Dibaca
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={(v) => setTab(v as NotifTab)}>
        <TabsList>
          <TabsTrigger value="ALL">Semua ({items.length})</TabsTrigger>
          <TabsTrigger value="UNREAD">Belum Dibaca ({unreadCount})</TabsTrigger>
          <TabsTrigger value="REVISION">Revisi &amp; Tenggat</TabsTrigger>
          <TabsTrigger value="APPROVAL">Persetujuan &amp; Telaah</TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <EmptyState
          title="Tidak ada notifikasi pada filter ini"
          description="Semua pemberitahuan penting pada kategori ini sudah Anda baca."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <Card
              key={n.id}
              className={cn(
                'transition-all hover:border-[#1E3A8A]/30',
                !n.isRead && 'border-blue-200 bg-blue-50/30',
              )}
            >
              <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-slate-200">
                    {getIcon(n.type)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                        {n.group} · {n.time}
                      </span>
                      {!n.isRead && (
                        <Badge variant="primary" className="text-[10px]">
                          Baru
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 text-sm font-extrabold text-slate-900">{n.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{n.message}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {!n.isRead && (
                    <Button variant="ghost" size="sm" onClick={() => markRead(n.id)}>
                      <Bell className="h-3.5 w-3.5" />
                      Dibaca
                    </Button>
                  )}
                  <Button variant="outline" size="sm" asChild onClick={() => markRead(n.id)}>
                    <Link href={n.href}>Buka Berkas →</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
