'use client';

import React, { useEffect, useState } from 'react';
import { ClipboardCheck, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function ConsultationPrepPage() {
  const { user, language, pushToast } = useApp();
  const [concerns, setConcerns] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [doctors, setDoctors] = useState<{ id: string; display_name: string; specialty: string }[]>([]);
  const [aiDraft, setAiDraft] = useState<string | null>(null);
  const [approveShare, setApproveShare] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/doctors')
      .then((r) => r.json())
      .then((d) => setDoctors(d.doctors || []))
      .catch(() => {});
  }, []);

  async function generatePrep(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: 'consultation_prep',
          language,
          message: `Prepare consultation questions, discussion topics, and a short checklist for these user-entered concerns: ${concerns}`,
        }),
      });
      const d = await res.json();
      setAiDraft(d.reply || d.error || 'Could not generate prep checklist.');
    } finally {
      setLoading(false);
    }
  }

  async function saveSummary() {
    if (!user) {
      pushToast('info', 'Sign in to save or share your consultation summary.');
      return;
    }
    const res = await fetch('/api/doctor-patient-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        doctorId: doctorId || undefined,
        concernsSummary: aiDraft ? `${concerns}\n\n${aiDraft}` : concerns,
        patientApprovedToShare: approveShare,
      }),
    });
    if (res.ok) pushToast('success', approveShare ? 'Summary saved and shared with selected doctor.' : 'Summary saved privately.');
    else pushToast('error', 'Failed to save summary.');
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <ClipboardCheck className="w-7 h-7 text-brand-600" /> AI Consultation Preparation Assistant
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Draft questions to ask and topics to discuss. You always review and approve before sharing anything with a doctor.
        </p>
      </div>

      <form onSubmit={generatePrep} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <textarea
          required
          rows={4}
          value={concerns}
          onChange={(e) => setConcerns(e.target.value)}
          placeholder="What symptoms, sleep patterns, stressors, or questions would you like to bring to your consultation?"
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm"
        />
        <button type="submit" disabled={loading} className="inline-flex items-center gap-2 rounded-xl bg-brand-600 text-white px-5 py-2.5 text-sm font-semibold">
          <Sparkles className="w-4 h-4" />
          {loading ? 'Preparing Checklist...' : 'Generate Consultation Checklist'}
        </button>
      </form>

      {aiDraft && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-bold">Review Your Consultation Summary</h2>
          <p className="text-sm whitespace-pre-line text-slate-700 dark:text-slate-300">{aiDraft}</p>
          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="">-- Keep Private (or choose verified doctor to share with) --</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.display_name} ({d.specialty})
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" checked={approveShare} onChange={(e) => setApproveShare(e.target.checked)} />
              I have reviewed this summary and explicitly approve sharing it with the selected doctor.
            </label>
            <button type="button" onClick={saveSummary} className="rounded-xl bg-tealcare-600 text-white px-4 py-2 text-xs font-semibold">
              Save Preparation Summary
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
