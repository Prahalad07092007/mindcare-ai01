'use client';

import React, { useState } from 'react';
import { Brain, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function CbtLearningCompanionPage() {
  const { language } = useApp();
  const [situation, setSituation] = useState('');
  const [emotion, setEmotion] = useState('');
  const [thought, setThought] = useState('');
  const [reframeGuide, setReframeGuide] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleReflect(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: 'cbt',
          language,
          message: `Situation: ${situation}\nEmotion: ${emotion}\nAutomatic Thought: ${thought}\nHelp me practice an educational thought-reframing exercise.`,
        }),
      });
      const d = await res.json();
      setReframeGuide(d.reply || d.error || 'Could not generate exercise.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Brain className="w-7 h-7 text-lavender-600" /> AI CBT Learning Companion
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Educational thought-journaling and reframing worksheet. This is a self-guided learning tool, not a replacement for professional psychotherapy.
        </p>
      </div>

      <form onSubmit={handleReflect} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div>
          <label className="block text-xs font-medium mb-1">1. Situation (What happened?)</label>
          <input required value={situation} onChange={(e) => setSituation(e.target.value)} placeholder="e.g., Received critical feedback on a presentation" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">2. Emotion & Intensity</label>
          <input required value={emotion} onChange={(e) => setEmotion(e.target.value)} placeholder="e.g., Anxious (7/10)" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">3. Automatic Thought</label>
          <textarea required rows={3} value={thought} onChange={(e) => setThought(e.target.value)} placeholder="e.g., I always mess things up" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm" />
        </div>
        <button type="submit" disabled={loading} className="inline-flex items-center gap-2 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white px-5 py-2.5 text-sm font-semibold">
          <Sparkles className="w-4 h-4" />
          {loading ? 'Working...' : 'Practice Balanced Reframing'}
        </button>
      </form>

      {reframeGuide && (
        <div className="rounded-2xl border border-lavender-200 dark:border-lavender-800 bg-lavender-50/60 dark:bg-lavender-950/30 p-6 text-sm whitespace-pre-line">
          {reframeGuide}
        </div>
      )}
    </div>
  );
}
