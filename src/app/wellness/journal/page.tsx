'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Download, Edit3, Lock, Search, Sparkles, Trash2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SetupNotice } from '@/components/SetupNotice';

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood_tag: string | null;
  ai_summary: string | null;
  created_at: string;
}

export default function PrivateJournalPage() {
  const { user, pushToast, supabaseConfigured } = useApp();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [q, setQ] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [moodTag, setMoodTag] = useState('');
  const [requestSummary, setRequestSummary] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadEntries = useCallback(async () => {
    if (!user) return;
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    const res = await fetch(`/api/journal?${params.toString()}`);
    if (res.ok) {
      const d = await res.json();
      setEntries(d.entries || []);
    }
  }, [user, q]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      pushToast('info', 'Please sign in to save private journal entries.');
      return;
    }
    setSaving(true);
    try {
      const url = editingId ? `/api/journal/${editingId}` : '/api/journal';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          moodTag: moodTag || undefined,
          requestAiSummary: !editingId && requestSummary,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        pushToast('error', d.error || 'Could not save entry.');
        return;
      }
      if (d.aiNotice) pushToast('info', d.aiNotice);
      pushToast('success', editingId ? 'Journal entry updated.' : 'Private journal entry saved.');
      setEditingId(null);
      setTitle('');
      setContent('');
      setMoodTag('');
      setRequestSummary(false);
      loadEntries();
    } finally {
      setSaving(false);
    }
  }

  async function deleteEntry(id: string) {
    if (!confirm('Delete this private journal entry permanently?')) return;
    const res = await fetch(`/api/journal/${id}`, { method: 'DELETE' });
    if (res.ok) {
      pushToast('info', 'Entry deleted.');
      loadEntries();
    }
  }

  function startEdit(entry: JournalEntry) {
    setEditingId(entry.id);
    setTitle(entry.title);
    setContent(entry.content);
    setMoodTag(entry.mood_tag || '');
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-tealcare-700 dark:text-tealcare-300">
            <Lock className="w-3.5 h-3.5" /> Strictly Private — Protected by Database RLS
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-brand-600" /> Personal Journal
          </h1>
          <p className="text-sm text-slate-500">
            Neither doctors nor administrators can view your private journal entries.
          </p>
        </div>

        {user && (
          <a
            href="/api/journal?export=true"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold self-start"
          >
            <Download className="w-4 h-4" /> Export Journal JSON
          </a>
        )}
      </div>

      {!supabaseConfigured && (
        <SetupNotice
          title="Supabase Setup Required"
          message="Configure Supabase credentials in .env.local to store strictly private journal entries."
        />
      )}

      {!user && supabaseConfigured && (
        <div className="rounded-2xl border border-brand-200 bg-brand-50/50 dark:bg-slate-900 p-5 flex items-center justify-between">
          <p className="text-sm">Sign in to write, edit, search, and export your private journal.</p>
          <Link href="/auth/login" className="rounded-xl bg-brand-600 text-white px-4 py-2 text-xs font-semibold">
            Sign In
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-card self-start"
        >
          <h2 className="text-lg font-bold">{editingId ? 'Edit Journal Entry' : 'New Private Entry'}</h2>
          <div>
            <label className="block text-xs font-medium mb-1">Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Today's reflection..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Optional Mood Tag</label>
            <input
              value={moodTag}
              onChange={(e) => setMoodTag(e.target.value)}
              placeholder="Calm, Reflective, Grateful..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Your Reflection *</label>
            <textarea
              required
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write freely in your private space..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          {!editingId && (
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={requestSummary}
                onChange={(e) => setRequestSummary(e.target.checked)}
              />
              Generate private AI reflection summary (requires consent in Privacy Settings)
            </label>
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-brand-600 hover:bg-brand-700 text-white py-2.5 text-sm font-semibold"
            >
              {saving ? 'Saving...' : editingId ? 'Update Entry' : 'Save Entry'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setTitle('');
                  setContent('');
                  setMoodTag('');
                }}
                className="rounded-xl border px-4 py-2 text-sm"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search your journal entries..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm"
            />
          </div>

          {entries.length === 0 ? (
            <div className="rounded-2xl border border-dashed p-10 text-center text-slate-500 text-sm">
              No journal entries found.
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white">{entry.title}</h3>
                      <p className="text-xs text-slate-500">
                        {new Date(entry.created_at).toLocaleString()}
                        {entry.mood_tag ? ` • ${entry.mood_tag}` : ''}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(entry)}
                        aria-label="Edit entry"
                        className="text-slate-400 hover:text-brand-600"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEntry(entry.id)}
                        aria-label="Delete entry"
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">{entry.content}</p>
                  {entry.ai_summary && (
                    <div className="rounded-xl bg-lavender-50 dark:bg-lavender-950/30 p-3 text-xs text-lavender-900 dark:text-lavender-200 flex items-start gap-2">
                      <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{entry.ai_summary}</span>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
