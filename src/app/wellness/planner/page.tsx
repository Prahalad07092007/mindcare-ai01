'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Circle, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface PlannerTask {
  id: string;
  title: string;
  category: string;
  target_date: string;
  reminder_time: string | null;
  is_completed: boolean;
}

export default function DailyWellnessPlannerPage() {
  const { user, pushToast } = useApp();
  const [tasks, setTasks] = useState<PlannerTask[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'mindfulness' | 'sleep' | 'exercise' | 'hydration' | 'break' | 'journaling' | 'custom'>('mindfulness');
  const [reminderTime, setReminderTime] = useState('');
  const [aiPlan, setAiPlan] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const loadTasks = useCallback(async () => {
    if (!user) return;
    const res = await fetch('/api/planner');
    if (res.ok) {
      const d = await res.json();
      setTasks(d.tasks || []);
    }
  }, [user]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      pushToast('info', 'Sign in to save personal wellness tasks.');
      return;
    }
    const res = await fetch('/api/planner', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, category, reminderTime: reminderTime || undefined }),
    });
    if (res.ok) {
      setTitle('');
      setReminderTime('');
      pushToast('success', 'Task added to your wellness planner.');
      loadTasks();
    }
  }

  async function toggleTask(task: PlannerTask) {
    const res = await fetch('/api/planner', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: task.id, isCompleted: !task.is_completed }),
    });
    if (res.ok) loadTasks();
  }

  async function removeTask(id: string) {
    await fetch(`/api/planner?id=${id}`, { method: 'DELETE' });
    loadTasks();
  }

  async function suggestAiPlan() {
    setLoadingAi(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: 'planner',
          message: 'Suggest a balanced gentle daily wellness plan covering hydration, breaks, light movement, mindfulness, and sleep wind-down.',
        }),
      });
      const d = await res.json();
      setAiPlan(d.reply || d.error || 'Could not generate suggestion.');
    } finally {
      setLoadingAi(false);
    }
  }

  const completed = tasks.filter((t) => t.is_completed).length;
  const pct = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Daily Wellness Planner</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Organize hydration, breaks, movement, mindfulness, journaling, and sleep routines.
          </p>
        </div>
        <button
          type="button"
          onClick={suggestAiPlan}
          disabled={loadingAi}
          className="inline-flex items-center gap-1.5 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white px-4 py-2 text-xs font-semibold self-start"
        >
          <Sparkles className="w-4 h-4" />
          {loadingAi ? 'Generating...' : 'AI Daily Plan Suggestion'}
        </button>
      </div>

      {!user && (
        <div className="rounded-2xl border border-brand-200 bg-brand-50/50 dark:bg-slate-900 p-4 flex items-center justify-between">
          <p className="text-sm">Sign in to save and track your personal wellness tasks.</p>
          <Link href="/auth/login" className="rounded-xl bg-brand-600 text-white px-4 py-2 text-xs font-semibold">
            Sign In
          </Link>
        </div>
      )}

      {aiPlan && (
        <div className="rounded-2xl border border-lavender-200 dark:border-lavender-800 bg-lavender-50/60 dark:bg-lavender-950/30 p-5 text-sm whitespace-pre-line">
          {aiPlan}
        </div>
      )}

      {/* Progress Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
        <div className="flex justify-between text-xs font-semibold">
          <span>Completion Progress</span>
          <span>
            {completed} / {tasks.length} tasks ({pct}%)
          </span>
        </div>
        <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div className="h-full bg-tealcare-500 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <form onSubmit={addTask} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add wellness task (e.g., 10-min walk)"
          className="sm:col-span-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as typeof category)}
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="mindfulness">Mindfulness</option>
          <option value="hydration">Water Reminder</option>
          <option value="break">Break Reminder</option>
          <option value="exercise">Exercise</option>
          <option value="journaling">Journaling</option>
          <option value="sleep">Sleep Routine</option>
          <option value="custom">Custom</option>
        </select>
        <div className="flex gap-2">
          <input
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs w-28"
          />
          <button type="submit" className="flex-1 rounded-xl bg-tealcare-600 text-white px-3 py-2 text-xs font-semibold inline-flex items-center justify-center gap-1">
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        {tasks.map((t) => (
          <div
            key={t.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3"
          >
            <button type="button" onClick={() => toggleTask(t)} className="flex items-center gap-3 text-left flex-1">
              {t.is_completed ? (
                <CheckCircle2 className="w-5 h-5 text-tealcare-600 shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-slate-400 shrink-0" />
              )}
              <div>
                <p className={`text-sm font-medium ${t.is_completed ? 'line-through text-slate-400' : ''}`}>
                  {t.title}
                </p>
                <p className="text-xs text-slate-500 capitalize">
                  {t.category} {t.reminder_time ? `• Reminder at ${t.reminder_time}` : ''}
                </p>
              </div>
            </button>
            <button type="button" onClick={() => removeTask(t.id)} className="text-slate-400 hover:text-rose-600" aria-label="Delete task">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
