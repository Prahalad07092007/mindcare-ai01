'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface NotifItem {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  action_url: string | null;
  created_at: string;
}

export default function NotificationsPage() {
  const { user, pushToast } = useApp();
  const [items, setItems] = useState<NotifItem[]>([]);

  const load = useCallback(async () => {
    if (!user) return;
    const res = await fetch('/api/notifications');
    if (res.ok) {
      const d = await res.json();
      setItems(d.notifications || []);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  async function markAllRead() {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAll: true }),
    });
    pushToast('info', 'All notifications marked read.');
    load();
  }

  async function markOneRead(id: string) {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    load();
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto p-12 text-center space-y-3">
        <h1 className="text-2xl font-bold">Sign in to view notifications</h1>
        <Link href="/auth/login" className="inline-block rounded-xl bg-brand-600 text-white px-5 py-2 text-sm font-semibold">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Bell className="w-7 h-7 text-brand-600" /> Notification Center
        </h1>
        <button type="button" onClick={markAllRead} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold">
          <CheckCheck className="w-4 h-4" /> Mark All Read
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center text-slate-500 text-sm">
          You have no notifications right now.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                n.is_read
                  ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 opacity-80'
                  : 'border-brand-300 dark:border-brand-700 bg-brand-50/40 dark:bg-brand-950/20'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase text-brand-600">{n.type}</span>
                  <span className="text-xs text-slate-400">{new Date(n.created_at).toLocaleString()}</span>
                </div>
                <h2 className="font-bold text-sm">{n.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                {n.action_url && (
                  <Link href={n.action_url} className="rounded-lg bg-brand-600 text-white px-3 py-1.5 text-xs font-semibold">
                    Open
                  </Link>
                )}
                {!n.is_read && (
                  <button type="button" onClick={() => markOneRead(n.id)} className="rounded-lg border px-3 py-1.5 text-xs">
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
