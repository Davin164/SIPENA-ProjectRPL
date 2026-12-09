'use client';

import Link from 'next/link';
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import type { NotificationItem } from '@/types/sipena';

type NotifTab = 'ALL' | 'UNREAD' | 'WARNING' | 'ACTION';

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<NotifTab>('ALL');

  useEffect(() => {
    let active = true;
    fetch('/api/notifications', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.notifications)) {
          setItems(data.notifications);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const unreadCount = items.filter((n) => !n.isRead).length;

  const filtered = useMemo(() => {
    return items.filter((n) => {
      if (tab === 'UNREAD') return !n.isRead;
      if (tab === 'WARNING') return n.kind === 'WARNING';
      if (tab === 'ACTION') return n.kind === 'ACTION' || n.kind === 'SUCCESS';
      return true;
    });
  }, [items, tab]);

  const markRead = async (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    }).catch(() => undefined);
  };

  const markAllRead = async () => {
    const res = await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ all: true }),
    });
    if (!res.ok) {
      toast.error('Gagal memperbarui status notifikasi');
      return;
    }
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    toast.success('Semua notifikasi ditandai sudah dibaca');
  };

  const getIcon = (kind: NotificationItem['kind']) => {
    if (kind === 'SUCCESS') return <CheckCircle2 className="h-5 w-5 text-emerald-600" />;
    if (kind === 'WARNING') return <RotateCcw className="h-5 w-5 text-amber-600" />;
    return <ClipboardCheck className="h-5 w-5 text-[#1E3A8A]" />;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pusat Notifikasi"
        description="Pemberitahuan perpindahan tahap pengajuan, permintaan revisi, pengesahan TTD QR, dan tenggat LPJ/SPJ."
        badge={<Badge variant="primary">{unreadCount} Belum Dibaca</Badge>}
        actions={
          <Button
            variant="outline"
            onClick={() => void markAllRead()}
            disabled={unreadCount === 0}
          >
            <CheckCheck className="h-4 w-4" />
            Tandai Semua Dibaca
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={(v) => setTab(v as NotifTab)}>
        <TabsList>
          <TabsTrigger value="ALL">Semua ({items.length})</TabsTrigger>
          <TabsTrigger value="UNREAD">Belum Dibaca ({unreadCount})</TabsTrigger>
          <TabsTrigger value="WARNING">Revisi &amp; Peringatan</TabsTrigger>
          <TabsTrigger value="ACTION">Persetujuan &amp; Telaah</TabsTrigger>
        </TabsList>
      </Tabs>

      {loading ? (
        <div className="flex items-center justify-center py-14 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#1E3A8A]" />
          <span className="text-sm font-medium">Memuat notifikasi...</span>
        </div>
      ) : filtered.length === 0 ? (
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
                    {getIcon(n.kind)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                        {n.time}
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
                    <Button variant="ghost" size="sm" onClick={() => void markRead(n.id)}>
                      <Bell className="h-3.5 w-3.5" />
                      Dibaca
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    onClick={() => void markRead(n.id)}
                  >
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
