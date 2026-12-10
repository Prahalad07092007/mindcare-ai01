'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BookOpen, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function KnowledgeAssistantPage() {
  const { language } = useApp();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function askKnowledge(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: 'knowledge',
          language,
          message: question,
        }),
      });
      const d = await res.json();
      setAnswer(d.reply || d.error || 'Could not retrieve answer.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <BookOpen className="w-7 h-7 text-tealcare-600" /> AI Mental Health Knowledge Assistant
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Educational information grounded in public mental health knowledge (WHO, NIMHANS, Tele-MANAS). For personal care, consult a verified professional.
        </p>
      </div>

      <form onSubmit={askKnowledge} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <input
          required
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask an educational question (e.g., What is the difference between burnout and everyday tiredness?)"
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm"
        />
        <button type="submit" disabled={loading} className="inline-flex items-center gap-2 rounded-xl bg-tealcare-600 text-white px-5 py-2.5 text-sm font-semibold">
          <Sparkles className="w-4 h-4" />
          {loading ? 'Researching...' : 'Ask Knowledge Assistant'}
        </button>
      </form>

      {answer && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3 text-sm whitespace-pre-line">
          <p>{answer}</p>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex gap-4 text-xs font-semibold text-brand-600">
            <Link href="/awareness">Browse Awareness Center →</Link>
            <Link href="/doctors">Find Verified Professionals →</Link>
          </div>
        </div>
      )}
    </div>
  );
}
