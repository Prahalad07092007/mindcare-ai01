'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Download, Shield, Trash2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function PrivacySettingsPage() {
  const { user, refreshUser, pushToast } = useApp();
  const router = useRouter();
  const [consents, setConsents] = useState({
    share_mood_with_doctors: false,
    share_assessment_with_doctors: false,
    allow_ai_mood_observations: true,
    allow_ai_journal_summary: false,
    allow_wellness_change_alerts: true,
    allow_sms_reminders: true,
    allow_email_reminders: true,
    wearable_data_consent: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetch('/api/privacy')
      .then((r) => r.json())
      .then((d) => {
        if (d.consents) {
          setConsents((prev) => ({ ...prev, ...d.consents }));
        }
      })
      .catch(() => {});
  }, [user]);

  async function saveConsents(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/privacy', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(consents),
      });
      if (res.ok) pushToast('success', 'Privacy and consent preferences saved.');
      else pushToast('error', 'Failed to save preferences.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteAccount() {
    if (!confirm('Permanently delete your MindCare account and all personal records? This cannot be undone.')) return;
    const res = await fetch('/api/privacy', { method: 'DELETE' });
    if (res.ok) {
      await refreshUser();
      pushToast('info', 'Account deleted.');
      router.push('/');
    } else {
      const d = await res.json();
      pushToast('error', d.error || 'Could not delete account.');
    }
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto p-12 text-center space-y-3">
        <h1 className="text-2xl font-bold">Sign in to manage Privacy & Consent</h1>
        <Link href="/auth/login" className="inline-block rounded-xl bg-brand-600 text-white px-5 py-2 text-sm font-semibold">
          Sign In
        </Link>
      </div>
    );
  }

  const toggleItems: { key: keyof typeof consents; label: string; desc: string }[] = [
    {
      key: 'share_mood_with_doctors',
      label: 'Share Mood Trends with Authorized Doctors',
      desc: 'Allows only doctors you have a confirmed/completed appointment with to view recent mood trends.',
    },
    {
      key: 'share_assessment_with_doctors',
      label: 'Share Wellness Assessments with Authorized Doctors',
      desc: 'Allows your appointed doctor to view self-reflection summaries.',
    },
    {
      key: 'allow_ai_mood_observations',
      label: 'AI Mood Observations',
      desc: 'Allow Gemini AI to generate brief non-diagnostic reflections when you log mood entries.',
    },
    {
      key: 'allow_ai_journal_summary',
      label: 'AI Journal Summarization (Opt-in)',
      desc: 'Your journal stays private; enable only if you request AI summaries of your entries.',
    },
    {
      key: 'allow_wellness_change_alerts',
      label: 'Wellness Change Check-in Alerts',
      desc: 'Receive neutral in-app suggestions when high-stress patterns are logged.',
    },
    {
      key: 'allow_sms_reminders',
      label: 'SMS Appointment Reminders',
      desc: 'Receive 24-hour and 1-hour reminders via SMS when configured.',
    },
    {
      key: 'allow_email_reminders',
      label: 'Email Appointment Notifications',
      desc: 'Receive booking confirmations and reminders via email.',
    },
    {
      key: 'wearable_data_consent',
      label: 'Wearable Wellness Integration Consent',
      desc: 'Allow syncing sleep and step wellness snapshots in Personal AI Wellness Twin.',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Shield className="w-7 h-7 text-tealcare-600" /> Privacy & Consent Settings
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          You are always in control of what data is shared, exported, or deleted.
        </p>
      </div>

      <form onSubmit={saveConsents} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-soft">
        {toggleItems.map((item) => (
          <label key={item.key} className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-3 cursor-pointer">
            <div>
              <p className="text-sm font-semibold">{item.label}</p>
              <p className="text-xs text-slate-500">{item.desc}</p>
            </div>
            <input
              type="checkbox"
              checked={consents[item.key]}
              onChange={(e) => setConsents((prev) => ({ ...prev, [item.key]: e.target.checked }))}
              className="mt-1 h-4 w-4 accent-tealcare-600"
            />
          </label>
        ))}

        <button type="submit" disabled={saving} className="rounded-xl bg-tealcare-600 text-white px-5 py-2.5 text-sm font-semibold">
          {saving ? 'Saving...' : 'Save Consent Preferences'}
        </button>
      </form>

      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-wrap items-center justify-between gap-4">
        <a href="/api/privacy?export=true" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold">
          <Download className="w-4 h-4" /> Export All Personal Data (JSON)
        </a>
        <button type="button" onClick={deleteAccount} className="inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-xs font-semibold">
          <Trash2 className="w-4 h-4" /> Delete Account Permanently
        </button>
      </div>
    </div>
  );
}
