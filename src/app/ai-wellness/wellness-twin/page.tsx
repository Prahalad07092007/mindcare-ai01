'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Activity, ShieldCheck, Sparkles, Watch } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function WellnessTwinPage() {
  const { user, language, pushToast } = useApp();
  const [moodCount, setMoodCount] = useState(0);
  const [avgMood, setAvgMood] = useState<string>('—');
  const [avgSleep, setAvgSleep] = useState<string>('—');
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Optional wearable sync state
  const [wearableSleep, setWearableSleep] = useState('7.5');
  const [wearableSteps, setWearableSteps] = useState('6500');
  const [wearableActive, setWearableActive] = useState('35');

  useEffect(() => {
    if (!user) return;
    fetch('/api/moods')
      .then((r) => r.json())
      .then((d) => {
        const list = d.entries || [];
        setMoodCount(list.length);
        if (list.length > 0) {
          const m = list.reduce((acc: number, x: { mood_score: number }) => acc + x.mood_score, 0) / list.length;
          const sList = list.filter((x: { sleep_hours: number | null }) => x.sleep_hours !== null);
          setAvgMood(m.toFixed(1));
          if (sList.length > 0) {
            const s = sList.reduce((acc: number, x: { sleep_hours: number }) => acc + Number(x.sleep_hours), 0) / sList.length;
            setAvgSleep(s.toFixed(1));
          }
        }
      })
      .catch(() => {});
  }, [user]);

  async function generateWeeklySummary() {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: 'wellness_twin',
          language,
          message: 'Summarize my recent self-reported wellness patterns and suggest 3 gentle habits for next week.',
          contextData: {
            moodEntriesLogged: moodCount,
            averageMoodScore: avgMood,
            averageSleepHours: avgSleep,
          },
        }),
      });
      const d = await res.json();
      setSummary(d.reply || d.error || 'Unable to generate summary.');
    } finally {
      setLoading(false);
    }
  }

  async function syncWearable(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      pushToast('info', 'Please sign in to connect wearable wellness logs.');
      return;
    }
    const res = await fetch('/api/wearables', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'manual_csv',
        sleepHours: Number(wearableSleep),
        steps: Number(wearableSteps),
        activeMinutes: Number(wearableActive),
      }),
    });
    const d = await res.json();
    if (res.ok) pushToast('success', 'Wearable wellness snapshot synced.');
    else pushToast('error', d.error || 'Could not sync wearable data.');
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender-50 dark:bg-lavender-950/60 text-lavender-700 dark:text-lavender-300 px-3 py-1 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" /> Educational Pattern Companion — Not a Medical Digital Replica
        </span>
        <h1 className="text-3xl font-bold">Personal AI Wellness Twin</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Visualize your self-reported mood, sleep, goals, and optional consented wearable summaries in one calm view.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs text-slate-500">Logged Mood Check-ins</p>
          <p className="text-3xl font-bold mt-1">{moodCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs text-slate-500">Average Mood Score</p>
          <p className="text-3xl font-bold mt-1 text-tealcare-600">{avgMood}/10</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs text-slate-500">Average Sleep</p>
          <p className="text-3xl font-bold mt-1 text-brand-600">{avgSleep} hrs</p>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Activity className="w-5 h-5 text-brand-600" /> Weekly Wellness Reflection
          </h2>
          <button
            type="button"
            onClick={generateWeeklySummary}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 text-xs font-semibold"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Analyzing Patterns...' : 'Generate Weekly Wellness Summary'}
          </button>
        </div>
        {summary && <p className="text-sm whitespace-pre-line text-slate-700 dark:text-slate-300">{summary}</p>}
      </div>

      {/* Optional Wearable Wellness Insights */}
      <form onSubmit={syncWearable} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Watch className="w-5 h-5 text-tealcare-600" /> Optional Wearable Wellness Log
          </h2>
          <Link href="/settings/privacy" className="text-xs text-brand-600 hover:underline">
            Manage Wearable Consent
          </Link>
        </div>
        <p className="text-xs text-slate-500">
          Requires explicit Wearable Data Consent in Privacy Settings. MindCare never infers psychiatric conditions from wearable data.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Sleep (hours)</label>
            <input value={wearableSleep} onChange={(e) => setWearableSleep(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Daily Steps</label>
            <input value={wearableSteps} onChange={(e) => setWearableSteps(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Active Minutes</label>
            <input value={wearableActive} onChange={(e) => setWearableActive(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm" />
          </div>
        </div>
        <button type="submit" className="rounded-xl bg-tealcare-600 text-white px-4 py-2 text-xs font-semibold">
          Save Consented Wearable Snapshot
        </button>
      </form>
    </div>
  );
}
