'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, FileText, Shield, Sparkles, Users, XCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SetupNotice } from '@/components/SetupNotice';

interface AdminPayload {
  stats: {
    totalUsers: number;
    patients: number;
    doctors: number;
    pendingVerifications: number;
    totalAppointments: number;
    confirmedAppointments: number;
  };
  users: { id: string; email: string; full_name: string; role: string; is_active: boolean }[];
  doctors: { id: string; display_name: string; specialty: string; license_number: string; verification_status: string }[];
  reports: { id: string; post_id: string | null; reason: string; status: string }[];
  articles: { id: string; title: string; category: string; status: string; ai_generated: boolean }[];
  smsLogs: { id: string; recipient_phone: string; provider: string; status: string; created_at: string }[];
  emailLogs: { id: string; recipient_email: string; provider: string; status: string; created_at: string }[];
  auditLogs: { id: string; action: string; resource_type: string; actor_role: string; created_at: string }[];
}

export default function AdminDashboardPage() {
  const { user, loadingUser, pushToast, supabaseConfigured } = useApp();
  const [data, setData] = useState<AdminPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'overview' | 'doctors' | 'moderation' | 'articles' | 'logs'>('overview');

  // AI Awareness Draft Generator
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState('stress');
  const [generating, setGenerating] = useState(false);

  const loadAdmin = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    const res = await fetch('/api/admin');
    const json = await res.json();
    if (!res.ok) setError(json.error || 'Failed to load admin data');
    else setData(json);
  }, [user]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  async function verifyDoctor(doctorId: string, decision: 'verified' | 'rejected') {
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify_doctor', doctorId, decision }),
    });
    if (res.ok) {
      pushToast('success', `Doctor marked ${decision}.`);
      loadAdmin();
    } else pushToast('error', 'Action failed.');
  }

  async function moderateReport(reportId: string, resolution: 'resolved' | 'dismissed', removePostId?: string | null) {
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'moderate_report',
        reportId,
        resolution,
        removePostId: removePostId || undefined,
      }),
    });
    if (res.ok) {
      pushToast('success', 'Report updated.');
      loadAdmin();
    }
  }

  async function generateArticleDraft(e: React.FormEvent) {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate_article_draft', topic, category, language: 'en' }),
      });
      const d = await res.json();
      if (!res.ok) pushToast('error', d.error || 'Could not generate draft.');
      else {
        pushToast('success', d.message || 'Draft created for review.');
        setTopic('');
        loadAdmin();
      }
    } finally {
      setGenerating(false);
    }
  }

  async function publishArticle(articleId: string, status: 'published' | 'archived') {
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'publish_article', articleId, status }),
    });
    if (res.ok) {
      pushToast('success', `Article ${status}.`);
      loadAdmin();
    }
  }

  if (loadingUser) return <div className="p-10 text-slate-500">Loading admin console...</div>;
  if (!supabaseConfigured) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <SetupNotice title="Supabase Setup Required" message="Configure Supabase credentials in .env.local to access Admin Dashboard." />
      </div>
    );
  }
  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto p-12 text-center space-y-3">
        <Shield className="w-10 h-10 text-brand-600 mx-auto" />
        <h1 className="text-2xl font-bold">Administrator Access Required</h1>
        <p className="text-sm text-slate-500">
          Promote an account role to <code>admin</code> in Supabase <code>profiles</code> table to access administrative controls.
        </p>
        <Link href="/auth/login" className="inline-block rounded-xl bg-brand-600 text-white px-5 py-2 text-sm font-semibold">
          Sign In
        </Link>
      </div>
    );
  }

  if (error) return <div className="max-w-4xl mx-auto p-8 text-rose-600">{error}</div>;
  if (!data) return <div className="max-w-4xl mx-auto p-8 text-slate-500">Loading platform metrics...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">MindCare Admin Control Center</h1>
          <p className="text-xs text-slate-500">
            Privacy-respecting administration: private patient journals and AI chats are hidden by RLS and never fetched here.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['overview', 'doctors', 'moderation', 'articles', 'logs'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize ${
                tab === t ? 'bg-brand-600 text-white' : 'border border-slate-200 dark:border-slate-700'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Total Users</p>
          <p className="text-2xl font-bold">{data.stats.totalUsers}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Patients</p>
          <p className="text-2xl font-bold">{data.stats.patients}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Doctors</p>
          <p className="text-2xl font-bold">{data.stats.doctors}</p>
        </div>
        <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 p-4">
          <p className="text-xs text-amber-700 dark:text-amber-300">Pending Verif.</p>
          <p className="text-2xl font-bold">{data.stats.pendingVerifications}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Appointments</p>
          <p className="text-2xl font-bold">{data.stats.totalAppointments}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Confirmed</p>
          <p className="text-2xl font-bold">{data.stats.confirmedAppointments}</p>
        </div>
      </div>

      {tab === 'overview' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Users className="w-5 h-5 text-brand-600" /> Registered Users
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2">Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.users.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100 dark:border-slate-800/60">
                    <td className="py-2 font-medium">{u.full_name}</td>
                    <td>{u.email}</td>
                    <td className="capitalize">{u.role}</td>
                    <td>{u.is_active ? 'Active' : 'Disabled'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'doctors' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-semibold">Doctor Credential Verifications</h2>
          {data.doctors.map((d) => (
            <div key={d.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{d.display_name}</p>
                <p className="text-xs text-slate-500">
                  {d.specialty} • License: <code>{d.license_number}</code> • Status:{' '}
                  <strong className="uppercase">{d.verification_status}</strong>
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => verifyDoctor(d.id, 'verified')}
                  className="rounded-lg bg-tealcare-600 text-white px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                </button>
                <button
                  type="button"
                  onClick={() => verifyDoctor(d.id, 'rejected')}
                  className="rounded-lg border border-rose-300 text-rose-600 px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1"
                >
                  <XCircle className="w-3.5 h-3.5" /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'moderation' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-semibold">Community Moderation Queue</h2>
          {data.reports.length === 0 ? (
            <p className="text-sm text-slate-500">No community reports in queue.</p>
          ) : (
            data.reports.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold">Reason: {r.reason}</p>
                  <p className="text-slate-500">Status: {r.status}</p>
                </div>
                {r.status === 'open' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => moderateReport(r.id, 'resolved', r.post_id)}
                      className="rounded-lg bg-rose-600 text-white px-3 py-1.5 font-semibold"
                    >
                      Remove Content
                    </button>
                    <button
                      type="button"
                      onClick={() => moderateReport(r.id, 'dismissed')}
                      className="rounded-lg border px-3 py-1.5"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'articles' && (
        <div className="space-y-6">
          <form onSubmit={generateArticleDraft} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-lavender-600" /> Admin AI Awareness Content Generator (Requires Human Review)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Article topic (e.g., Managing Exam Stress)"
                className="sm:col-span-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                <option value="stress">Stress</option>
                <option value="anxiety">Anxiety</option>
                <option value="sleep">Sleep</option>
                <option value="self_care">Self-Care</option>
                <option value="family_support">Family Support</option>
              </select>
            </div>
            <button type="submit" disabled={generating} className="rounded-xl bg-lavender-600 text-white px-4 py-2 text-xs font-semibold">
              {generating ? 'Drafting via Gemini...' : 'Generate Draft for Review'}
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <FileText className="w-4 h-4" /> Articles & Drafts
            </h3>
            {data.articles.map((art) => (
              <div key={art.id} className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs">
                <div>
                  <p className="font-semibold">{art.title}</p>
                  <p className="text-slate-500">
                    {art.category} • {art.status} {art.ai_generated ? '• AI Draft' : ''}
                  </p>
                </div>
                {art.status !== 'published' && (
                  <button
                    type="button"
                    onClick={() => publishArticle(art.id, 'published')}
                    className="rounded-lg bg-tealcare-600 text-white px-3 py-1.5 font-semibold"
                  >
                    Approve & Publish
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'logs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2 text-xs">
            <h2 className="text-base font-semibold">SMS & Email Delivery Logs</h2>
            {data.smsLogs.map((s) => (
              <p key={s.id} className="border-b border-slate-100 dark:border-slate-800 py-1">
                [SMS/{s.provider}] {s.recipient_phone} — <strong>{s.status}</strong>
              </p>
            ))}
            {data.emailLogs.map((e) => (
              <p key={e.id} className="border-b border-slate-100 dark:border-slate-800 py-1">
                [Email/{e.provider}] {e.recipient_email} — <strong>{e.status}</strong>
              </p>
            ))}
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2 text-xs">
            <h2 className="text-base font-semibold">Security Audit Logs</h2>
            {data.auditLogs.map((l) => (
              <p key={l.id} className="border-b border-slate-100 dark:border-slate-800 py-1">
                <strong>{l.action}</strong> ({l.resource_type}) — {l.actor_role || 'system'} •{' '}
                {new Date(l.created_at).toLocaleString()}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
