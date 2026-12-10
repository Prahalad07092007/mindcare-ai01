'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Activity, Calendar, Sparkles } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '@/context/AppContext';
import { SetupNotice } from '@/components/SetupNotice';

interface MoodEntry {
  id: string;
  entry_date: string;
  mood_label: string;
  mood_score: number;
  stress_level: number;
  sleep_hours: number | null;
  emotion_tags: string[];
  notes: string | null;
  ai_observation: string | null;
}

const MOOD_OPTIONS = [
  { value: 'joyful', label: 'Joyful' },
  { value: 'calm', label: 'Calm' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'anxious', label: 'Anxious' },
  { value: 'stressed', label: 'Stressed' },
  { value: 'sad', label: 'Sad' },
  { value: 'overwhelmed', label: 'Overwhelmed' },
] as const;

const EMOTION_TAGS = ['Grateful', 'Tired', 'Hopeful', 'Restless', 'Focused', 'Lonely', 'Peaceful'];

export default function MoodTrackerPage() {
  const { user, pushToast, supabaseConfigured } = useApp();
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [range, setRange] = useState<'week' | 'month'>('week');
  const [moodLabel, setMoodLabel] = useState<string>('calm');
  const [moodScore, setMoodScore] = useState(7);
  const [stressLevel, setStressLevel] = useState(4);
  const [sleepHours, setSleepHours] = useState('7.5');
  const [tags, setTags] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadMoods = useCallback(async () => {
    if (!user) return;
    const res = await fetch('/api/moods');
    if (res.ok) {
      const d = await res.json();
      setEntries(d.entries || []);
    }
  }, [user]);

  useEffect(() => {
    loadMoods();
  }, [loadMoods]);

  function toggleTag(tag: string) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      pushToast('info', 'Please sign in to save your private mood history.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/moods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moodLabel,
          moodScore,
          stressLevel,
          sleepHours: sleepHours ? Number(sleepHours) : undefined,
          emotionTags: tags,
          notes,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        pushToast('error', d.error || 'Could not save mood entry.');
        return;
      }
      pushToast('success', 'Mood check-in saved privately.');
      setNotes('');
      setTags([]);
      loadMoods();
    } finally {
      setSaving(false);
    }
  }

  const sliced = entries.slice(0, range === 'week' ? 7 : 30).reverse();
  const chartData = sliced.map((e) => ({
    date: e.entry_date.slice(5),
    mood: e.mood_score,
    stress: e.stress_level,
    sleep: e.sleep_hours ?? 0,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-7 h-7 text-tealcare-600" /> Mood, Stress & Sleep Tracker
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Private by default. Observations reflect your self-reported entries and are not medical diagnoses.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/wellness/journal" className="rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold">
            Private Journal
          </Link>
          <Link href="/wellness/planner" className="rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold">
            Wellness Planner
          </Link>
        </div>
      </div>

      {!supabaseConfigured && (
        <SetupNotice
          title="Supabase Required for Private Mood Persistence"
          message="Configure Supabase in .env.local to store encrypted, RLS-protected mood records."
        />
      )}

      {!user && supabaseConfigured && (
        <div className="rounded-2xl border border-brand-200 bg-brand-50/60 dark:bg-slate-900 p-5 flex items-center justify-between gap-4">
          <p className="text-sm">Sign in to save your daily mood entries and view weekly/monthly trends.</p>
          <Link href="/auth/login" className="rounded-xl bg-brand-600 text-white px-4 py-2 text-xs font-semibold">
            Sign In
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Entry Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card space-y-4"
        >
          <h2 className="text-lg font-bold">Log Today’s Check-In</h2>

          <div>
            <label className="block text-xs font-medium mb-1.5">How are you feeling?</label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setMoodLabel(m.value)}
                  className={`rounded-xl border py-2 text-xs font-semibold transition ${
                    moodLabel === m.value
                      ? 'border-tealcare-600 bg-tealcare-50 text-tealcare-700 dark:bg-tealcare-950/60 dark:text-tealcare-300'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span>Mood Score</span>
              <strong>{moodScore}/10</strong>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={moodScore}
              onChange={(e) => setMoodScore(Number(e.target.value))}
              className="w-full accent-tealcare-600"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span>Stress Level</span>
              <strong>{stressLevel}/10</strong>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={stressLevel}
              onChange={(e) => setStressLevel(Number(e.target.value))}
              className="w-full accent-lavender-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Sleep Last Night (hours)</label>
            <input
              type="number"
              step="0.5"
              min={0}
              max={24}
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5">Optional Emotion Tags</label>
            <div className="flex flex-wrap gap-1.5">
              {EMOTION_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full px-3 py-1 text-xs border ${
                    tags.includes(tag)
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Personal Notes (Private)</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What influenced your day?"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-tealcare-600 hover:bg-tealcare-700 text-white py-2.5 text-sm font-semibold"
          >
            {saving ? 'Saving...' : 'Save Mood Entry'}
          </button>
        </form>

        {/* Charts & History */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Mood & Sleep Analytics</h2>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setRange('week')}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                    range === 'week' ? 'bg-brand-600 text-white' : 'border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Weekly
                </button>
                <button
                  type="button"
                  onClick={() => setRange('month')}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                    range === 'month' ? 'bg-brand-600 text-white' : 'border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Monthly
                </button>
              </div>
            </div>

            {chartData.length === 0 ? (
              <p className="text-sm text-slate-500 py-10 text-center">No mood records logged yet.</p>
            ) : (
              <div className="space-y-6">
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="date" fontSize={11} />
                      <YAxis domain={[1, 10]} fontSize={11} />
                      <Tooltip />
                      <Line type="monotone" dataKey="mood" stroke="#24afa6" strokeWidth={2.5} name="Mood (1-10)" />
                      <Line type="monotone" dataKey="stress" stroke="#8b74f1" strokeWidth={2} name="Stress (1-10)" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="h-40 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="date" fontSize={11} />
                      <YAxis domain={[0, 12]} fontSize={11} />
                      <Tooltip />
                      <Bar dataKey="sleep" fill="#2d8cf0" name="Sleep (hrs)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Calendar className="w-5 h-5 text-brand-600" /> Mood History
            </h2>
            {entries.length === 0 ? (
              <p className="text-sm text-slate-500">Your mood entries will appear here.</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {entries.map((entry) => (
                  <div key={entry.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-sm space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold capitalize">{entry.mood_label}</span>
                      <span className="text-xs text-slate-500">{entry.entry_date}</span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Mood: {entry.mood_score}/10 • Stress: {entry.stress_level}/10{' '}
                      {entry.sleep_hours !== null ? `• Sleep: ${entry.sleep_hours}h` : ''}
                    </p>
                    {entry.notes && <p className="text-xs text-slate-700 dark:text-slate-300">{entry.notes}</p>}
                    {entry.ai_observation && (
                      <div className="rounded-lg bg-lavender-50 dark:bg-lavender-950/30 p-2.5 text-xs text-lavender-900 dark:text-lavender-200 flex items-start gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{entry.ai_observation}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
