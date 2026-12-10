'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, CalendarPlus, Clock, FileCheck, ShieldAlert } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SetupNotice } from '@/components/SetupNotice';

interface DoctorData {
  id: string;
  display_name: string;
  qualifications: string;
  specialty: string;
  city: string;
  consultation_fee: number | null;
  bio: string | null;
  verification_status: string;
}

interface AppointmentItem {
  id: string;
  booking_code: string;
  consultation_type: string;
  status: string;
  reason: string | null;
  patient?: { full_name: string; email: string } | null;
  slot?: { slot_start: string } | null;
}

export default function DoctorDashboardPage() {
  const { user, loadingUser, pushToast, supabaseConfigured } = useApp();
  const [doctor, setDoctor] = useState<DoctorData | null>(null);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [consentedSummaries, setConsentedSummaries] = useState<
    { id: string; concerns_summary: string; questions_to_ask: string[]; patient?: { full_name: string } }[]
  >([]);
  const [consentedMoods, setConsentedMoods] = useState<
    { patientId: string; moods: { entry_date: string; mood_label: string; mood_score: number; stress_level: number }[] }[]
  >([]);

  const [slotStart, setSlotStart] = useState('');
  const [slotDuration, setSlotDuration] = useState('30');
  const [slotType, setSlotType] = useState<'video' | 'audio' | 'in_person'>('video');

  const [activeApptId, setActiveApptId] = useState<string | null>(null);
  const [consultNotes, setConsultNotes] = useState('');
  const [followUp, setFollowUp] = useState('');

  const loadData = useCallback(async () => {
    if (!user) return;
    const [docRes, apptRes, patRes] = await Promise.all([
      fetch('/api/doctors?mine=true'),
      fetch('/api/appointments'),
      fetch('/api/doctor-patient-data'),
    ]);
    if (docRes.ok) {
      const d = await docRes.json();
      setDoctor(d.doctors?.[0] || null);
    }
    if (apptRes.ok) {
      const d = await apptRes.json();
      setAppointments(d.appointments || []);
    }
    if (patRes.ok) {
      const d = await patRes.json();
      setConsentedSummaries(d.summaries || []);
      setConsentedMoods(d.consentedMoods || []);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function addSlot(e: React.FormEvent) {
    e.preventDefault();
    if (!doctor || !slotStart) return;
    const start = new Date(slotStart);
    const end = new Date(start.getTime() + Number(slotDuration) * 60_000);
    const res = await fetch(`/api/doctors/${doctor.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        newSlot: {
          slotStart: start.toISOString(),
          slotEnd: end.toISOString(),
          consultationType: slotType,
          timezone: 'Asia/Kolkata',
        },
      }),
    });
    if (res.ok) {
      pushToast('success', 'Availability slot published.');
      setSlotStart('');
    } else {
      const d = await res.json();
      pushToast('error', d.error || 'Could not add slot');
    }
  }

  async function submitConsultationNotes(e: React.FormEvent) {
    e.preventDefault();
    if (!activeApptId) return;
    const res = await fetch(`/api/appointments/${activeApptId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'complete',
        consultationNotes: consultNotes,
        followUpRecommendations: followUp,
        shareWithPatient: true,
      }),
    });
    if (res.ok) {
      pushToast('success', 'Consultation completed and notes saved.');
      setActiveApptId(null);
      setConsultNotes('');
      setFollowUp('');
      loadData();
    } else {
      const d = await res.json();
      pushToast('error', d.error || 'Failed to save notes');
    }
  }

  if (loadingUser) return <div className="p-10 text-slate-500">Loading doctor dashboard...</div>;
  if (!supabaseConfigured) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <SetupNotice title="Supabase Setup Required" message="Configure Supabase credentials in .env.local to access the Doctor Dashboard." />
      </div>
    );
  }
  if (!user || (user.role !== 'doctor' && user.role !== 'admin')) {
    return (
      <div className="max-w-xl mx-auto p-12 text-center space-y-3">
        <h1 className="text-2xl font-bold">Doctor Access Only</h1>
        <p className="text-sm text-slate-500">Please sign in with a registered doctor account.</p>
        <Link href="/auth/login" className="inline-block rounded-xl bg-brand-600 text-white px-5 py-2 text-sm font-semibold">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{doctor?.display_name || user.fullName}</h1>
            {doctor?.verification_status === 'verified' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-tealcare-50 dark:bg-tealcare-950/50 text-tealcare-700 dark:text-tealcare-300 px-3 py-0.5 text-xs font-semibold">
                <BadgeCheck className="w-4 h-4" /> Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-3 py-0.5 text-xs font-semibold">
                <Clock className="w-3.5 h-3.5" /> {doctor?.verification_status || 'Pending Verification'}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500">
            {doctor?.specialty} • {doctor?.qualifications} • {doctor?.city}
          </p>
        </div>
        <Link href="/notifications" className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold">
          Notification Center
        </Link>
      </div>

      {doctor?.verification_status !== 'verified' && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-4 flex items-start gap-3 text-sm text-amber-900 dark:text-amber-200">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
          <p>
            Your profile is currently <strong>{doctor?.verification_status || 'pending'}</strong>. You will appear in the public Doctor Directory once an administrator reviews your registration credentials.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Publish Availability Slot */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <CalendarPlus className="w-5 h-5 text-tealcare-600" /> Add Availability Slot
          </h2>
          <form onSubmit={addSlot} className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1">Start Date & Time</label>
              <input
                type="datetime-local"
                required
                value={slotStart}
                onChange={(e) => setSlotStart(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Duration (min)</label>
                <select
                  value={slotDuration}
                  onChange={(e) => setSlotDuration(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="30">30 min</option>
                  <option value="45">45 min</option>
                  <option value="60">60 min</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Type</label>
                <select
                  value={slotType}
                  onChange={(e) => setSlotType(e.target.value as 'video' | 'audio' | 'in_person')}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="video">Video</option>
                  <option value="audio">Audio</option>
                  <option value="in_person">In-Person</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-tealcare-600 hover:bg-tealcare-700 text-white py-2.5 text-sm font-semibold"
            >
              Publish Slot
            </button>
          </form>
        </div>

        {/* Consultations */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-semibold">Consultations</h2>
          {appointments.length === 0 ? (
            <p className="text-sm text-slate-500">No consultations booked yet.</p>
          ) : (
            <div className="space-y-3">
              {appointments.map((a) => (
                <div key={a.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-brand-600 mr-2">{a.booking_code}</span>
                      <span className="text-sm font-semibold">{a.patient?.full_name || 'Patient'}</span>
                    </div>
                    <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold uppercase">
                      {a.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {a.slot?.slot_start ? new Date(a.slot.slot_start).toLocaleString() : ''} • {a.consultation_type}
                  </p>
                  {a.reason && <p className="text-xs text-slate-700 dark:text-slate-300">Topic: {a.reason}</p>}
                  {a.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => setActiveApptId(a.id)}
                      className="rounded-lg bg-brand-600 text-white px-3 py-1.5 text-xs font-semibold"
                    >
                      Add Consultation Notes & Complete
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeApptId && (
            <form onSubmit={submitConsultationNotes} className="rounded-2xl border border-brand-200 bg-brand-50/40 dark:bg-slate-950 p-4 space-y-3">
              <h3 className="text-sm font-semibold">Consultation Notes & Follow-Up</h3>
              <textarea
                required
                rows={3}
                value={consultNotes}
                onChange={(e) => setConsultNotes(e.target.value)}
                placeholder="Enter consultation summary..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-sm"
              />
              <textarea
                rows={2}
                value={followUp}
                onChange={(e) => setFollowUp(e.target.value)}
                placeholder="Follow-up recommendations..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-sm"
              />
              <div className="flex gap-2">
                <button type="submit" className="rounded-xl bg-tealcare-600 text-white px-4 py-2 text-xs font-semibold">
                  Save & Share with Patient
                </button>
                <button type="button" onClick={() => setActiveApptId(null)} className="rounded-xl border px-4 py-2 text-xs">
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Patient-Consented Summaries ONLY */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <FileCheck className="w-5 h-5 text-tealcare-600" />
          <h2 className="text-lg font-semibold">Patient-Consented Summaries & Wellness Logs</h2>
        </div>
        <p className="text-xs text-slate-500">
          Only records explicitly approved by the patient in Consultation Prep or Privacy Settings appear here.
        </p>
        {consentedSummaries.length === 0 && consentedMoods.length === 0 ? (
          <p className="text-sm text-slate-500">No patient-authorized summaries shared yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {consentedSummaries.map((s) => (
              <div key={s.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-sm space-y-2">
                <p className="font-semibold">{s.patient?.full_name || 'Consented Patient'}</p>
                <p className="text-slate-600 dark:text-slate-300">{s.concerns_summary}</p>
              </div>
            ))}
            {consentedMoods.map((cm) => (
              <div key={cm.patientId} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-xs space-y-1">
                <p className="font-semibold">Consented 7-Day Mood Log</p>
                {cm.moods.map((m, idx) => (
                  <p key={idx}>
                    {m.entry_date}: {m.mood_label} (Mood {m.mood_score}/10, Stress {m.stress_level}/10)
                  </p>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
