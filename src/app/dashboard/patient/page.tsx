'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Bell,
  BookOpen,
  Calendar,
  Heart,
  PhoneCall,
  Plus,
  Shield,
  Sparkles,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import {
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

interface AppointmentRow {
  id: string;
  booking_code: string;
  consultation_type: string;
  status: string;
  reason: string | null;
  slot?: { slot_start: string; timezone: string } | null;
  doctor?: { id: string; display_name: string; specialty: string; city: string } | null;
}

interface MoodRow {
  id: string;
  entry_date: string;
  mood_label: string;
  mood_score: number;
  stress_level: number;
  sleep_hours: number | null;
}

interface TrustedContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
}

export default function PatientDashboardPage() {
  const { user, loadingUser, pushToast, supabaseConfigured } = useApp();
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [moods, setMoods] = useState<MoodRow[]>([]);
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [savedDoctors, setSavedDoctors] = useState<{ id: string; doctor?: { id: string; display_name: string; specialty: string } }[]>([]);
  const [savedHospitals, setSavedHospitals] = useState<{ id: string; external_name: string; external_address: string | null }[]>([]);
  const [tasksCount, setTasksCount] = useState({ total: 0, done: 0 });
  const [journalsCount, setJournalsCount] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [doctorNotes, setDoctorNotes] = useState<{ id: string; consultation_notes: string; follow_up_recommendations: string | null; doctor?: { display_name: string } }[]>([]);

  const [newContactName, setNewContactName] = useState('');
  const [newContactRel, setNewContactRel] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    const [apptsRes, moodsRes, contactsRes, plannerRes, journalRes, notifRes, notesRes] =
      await Promise.all([
        fetch('/api/appointments'),
        fetch('/api/moods'),
        fetch('/api/trusted-contacts'),
        fetch('/api/planner'),
        fetch('/api/journal'),
        fetch('/api/notifications'),
        fetch('/api/doctor-patient-data'),
      ]);

    if (apptsRes.ok) {
      const d = await apptsRes.json();
      setAppointments(d.appointments || []);
    }
    if (moodsRes.ok) {
      const d = await moodsRes.json();
      setMoods(d.entries || []);
    }
    if (contactsRes.ok) {
      const d = await contactsRes.json();
      setContacts(d.contacts || []);
      setSavedDoctors(d.savedDoctors || []);
      setSavedHospitals(d.savedHospitals || []);
    }
    if (plannerRes.ok) {
      const d = await plannerRes.json();
      const tasks = d.tasks || [];
      setTasksCount({
        total: tasks.length,
        done: tasks.filter((t: { is_completed: boolean }) => t.is_completed).length,
      });
    }
    if (journalRes.ok) {
      const d = await journalRes.json();
      setJournalsCount((d.entries || []).length);
    }
    if (notifRes.ok) {
      const d = await notifRes.json();
      setUnreadNotifications((d.notifications || []).filter((n: { is_read: boolean }) => !n.is_read).length);
    }
    if (notesRes.ok) {
      const d = await notesRes.json();
      setDoctorNotes(d.doctorNotes || []);
    }
  }, [user]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function cancelAppointment(id: string) {
    if (!confirm('Cancel this appointment? The slot will be released.')) return;
    const res = await fetch(`/api/appointments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'cancel', reason: 'Cancelled by patient' }),
    });
    if (res.ok) {
      pushToast('success', 'Appointment cancelled.');
      loadDashboard();
    } else {
      const d = await res.json();
      pushToast('error', d.error || 'Could not cancel');
    }
  }

  async function addContact(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/trusted-contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'contact',
        name: newContactName,
        relationship: newContactRel,
        phone: newContactPhone,
      }),
    });
    if (res.ok) {
      setNewContactName('');
      setNewContactRel('');
      setNewContactPhone('');
      pushToast('success', 'Trusted contact saved.');
      loadDashboard();
    } else {
      pushToast('error', 'Failed to save contact.');
    }
  }

  async function deleteContact(id: string) {
    await fetch(`/api/trusted-contacts?kind=contact&id=${id}`, { method: 'DELETE' });
    loadDashboard();
  }

  if (loadingUser) {
    return <div className="max-w-7xl mx-auto p-10 text-slate-500">Loading patient dashboard...</div>;
  }

  if (!supabaseConfigured) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <SetupNotice
          title="Supabase Setup Required for Patient Dashboard"
          message="Configure NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in .env.local to use authenticated dashboards."
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold">Sign in to view your Patient Dashboard</h1>
        <p className="text-sm text-slate-500">
          Your appointments, mood history, private journal, and emergency contacts are protected behind authentication.
        </p>
        <Link href="/auth/login" className="inline-block rounded-xl bg-brand-600 text-white px-5 py-2.5 text-sm font-semibold">
          Sign In
        </Link>
      </div>
    );
  }

  const chartData = [...moods]
    .slice(0, 14)
    .reverse()
    .map((m) => ({
      date: m.entry_date.slice(5),
      mood: m.mood_score,
      stress: m.stress_level,
    }));

  const upcoming = appointments.filter((a) => ['confirmed', 'pending', 'rescheduled'].includes(a.status));
  const previous = appointments.filter((a) => ['completed', 'cancelled'].includes(a.status));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Welcome header */}
      <div className="rounded-3xl bg-gradient-to-r from-brand-700 via-tealcare-700 to-lavender-700 text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-soft">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wider text-white/80 font-semibold">Patient Wellness Dashboard</p>
          <h1 className="text-2xl sm:text-3xl font-bold">Welcome back, {user.fullName}</h1>
          <p className="text-sm text-white/85">
            Track your emotional well-being, manage consultations, and control your data privacy.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/appointments/book" className="rounded-xl bg-white text-brand-700 px-4 py-2 text-xs font-bold">
            + Book Doctor
          </Link>
          <Link href="/wellness/mood" className="rounded-xl bg-white/15 hover:bg-white/25 text-white px-4 py-2 text-xs font-semibold">
            Log Mood
          </Link>
          <Link href="/settings/privacy" className="rounded-xl bg-white/15 hover:bg-white/25 text-white px-4 py-2 text-xs font-semibold inline-flex items-center gap-1">
            <Shield className="w-3.5 h-3.5" /> Privacy & Consent
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/appointments/book" className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1 hover:border-brand-400">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Upcoming Visits</span>
            <Calendar className="w-4 h-4 text-brand-600" />
          </div>
          <p className="text-2xl font-bold">{upcoming.length}</p>
        </Link>
        <Link href="/wellness/mood" className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1 hover:border-tealcare-400">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Mood Check-ins</span>
            <Activity className="w-4 h-4 text-tealcare-600" />
          </div>
          <p className="text-2xl font-bold">{moods.length}</p>
        </Link>
        <Link href="/wellness/planner" className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1 hover:border-lavender-400">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Wellness Tasks</span>
            <Sparkles className="w-4 h-4 text-lavender-600" />
          </div>
          <p className="text-2xl font-bold">
            {tasksCount.done}/{tasksCount.total}
          </p>
        </Link>
        <Link href="/notifications" className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1 hover:border-amber-400">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Unread Alerts</span>
            <Bell className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold">{unreadNotifications}</p>
        </Link>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mood Trend Chart + Appointments */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Mood & Stress Trend</h2>
                <p className="text-xs text-slate-500">Self-reported scores (1–10 scale)</p>
              </div>
              <Link href="/wellness/mood" className="text-xs font-semibold text-brand-600 hover:underline">
                Open Mood Tracker →
              </Link>
            </div>
            {chartData.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                No mood entries yet. Log your first mood check-in to visualize trends.
              </p>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" fontSize={11} />
                    <YAxis domain={[1, 10]} fontSize={11} />
                    <Tooltip />
                    <Line type="monotone" dataKey="mood" stroke="#24afa6" strokeWidth={2.5} name="Mood" />
                    <Line type="monotone" dataKey="stress" stroke="#8b74f1" strokeWidth={2} name="Stress" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Upcoming & Past Appointments</h2>
              <Link href="/doctors" className="text-xs font-semibold text-brand-600 hover:underline">
                Find Doctors →
              </Link>
            </div>
            {appointments.length === 0 ? (
              <p className="text-sm text-slate-500">No appointments scheduled yet.</p>
            ) : (
              <div className="space-y-3">
                {[...upcoming, ...previous].slice(0, 6).map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brand-600">{a.booking_code}</span>
                        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-semibold uppercase">
                          {a.status}
                        </span>
                      </div>
                      <p className="text-sm font-semibold">
                        {a.doctor?.display_name || 'Verified Doctor'} ({a.doctor?.specialty})
                      </p>
                      <p className="text-xs text-slate-500">
                        {a.slot?.slot_start ? new Date(a.slot.slot_start).toLocaleString() : ''} •{' '}
                        {a.consultation_type.replace('_', ' ')}
                      </p>
                    </div>
                    {a.status === 'confirmed' && (
                      <button
                        type="button"
                        onClick={() => cancelAppointment(a.id)}
                        className="rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 px-3 py-1.5 text-xs font-semibold self-start sm:self-center"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {doctorNotes.length > 0 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
              <h2 className="text-lg font-semibold">Doctor Consultation Follow-ups</h2>
              {doctorNotes.map((n) => (
                <div key={n.id} className="rounded-xl bg-slate-50 dark:bg-slate-950 p-4 text-sm space-y-1">
                  <p className="font-semibold text-tealcare-700 dark:text-tealcare-400">
                    {n.doctor?.display_name || 'Doctor'}
                  </p>
                  <p>{n.consultation_notes}</p>
                  {n.follow_up_recommendations && (
                    <p className="text-xs text-slate-500">Follow-up: {n.follow_up_recommendations}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar: Quick Tools, Trusted Contacts, Saved Items */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h2 className="text-base font-semibold">Wellness & AI Shortcuts</h2>
            <div className="grid grid-cols-1 gap-2 text-sm">
              <Link href="/ai-wellness/wellness-twin" className="rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-lavender-600" /> Personal AI Wellness Twin
              </Link>
              <Link href="/ai-wellness/consultation-prep" className="rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-brand-600" /> Consultation Prep Assistant
              </Link>
              <Link href="/wellness/journal" className="rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-tealcare-600" /> Private Journal
                </span>
                <span className="text-xs text-slate-400">{journalsCount}</span>
              </Link>
              <Link href="/helplines" className="rounded-xl border border-rose-200 dark:border-rose-900 px-3 py-2.5 bg-rose-50/50 dark:bg-rose-950/20 flex items-center gap-2 text-rose-700 dark:text-rose-300 font-medium">
                <PhoneCall className="w-4 h-4" /> Helpline Directory
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-rose-500" /> Trusted Emergency Contacts
              </h2>
            </div>
            <div className="space-y-2">
              {contacts.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs">
                  <div>
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-slate-500">
                      {c.relationship} • {c.phone}
                    </p>
                  </div>
                  <button type="button" onClick={() => deleteContact(c.id)} aria-label="Remove contact" className="text-slate-400 hover:text-rose-600">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={addContact} className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <input
                required
                value={newContactName}
                onChange={(e) => setNewContactName(e.target.value)}
                placeholder="Contact Name"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  value={newContactRel}
                  onChange={(e) => setNewContactRel(e.target.value)}
                  placeholder="Relationship"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                />
                <input
                  required
                  value={newContactPhone}
                  onChange={(e) => setNewContactPhone(e.target.value)}
                  placeholder="Phone"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-slate-900 dark:bg-slate-800 text-white py-1.5 text-xs font-semibold inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Trusted Contact
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 text-xs">
            <h2 className="text-base font-semibold">Saved Doctors & Hospitals</h2>
            <p className="text-slate-500">
              Saved Doctors: <strong>{savedDoctors.length}</strong> • Saved Hospitals:{' '}
              <strong>{savedHospitals.length}</strong>
            </p>
            {savedDoctors.slice(0, 3).map((sd) => (
              <Link
                key={sd.id}
                href={`/doctors/${sd.doctor?.id}`}
                className="block rounded-lg bg-slate-50 dark:bg-slate-950 p-2 hover:underline"
              >
                {sd.doctor?.display_name} — {sd.doctor?.specialty}
              </Link>
            ))}
            {savedHospitals.slice(0, 3).map((sh) => (
              <div key={sh.id} className="rounded-lg bg-slate-50 dark:bg-slate-950 p-2">
                <p className="font-semibold">{sh.external_name}</p>
                {sh.external_address && <p className="text-slate-500">{sh.external_address}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
