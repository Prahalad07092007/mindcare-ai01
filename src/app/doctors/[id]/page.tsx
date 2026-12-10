'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { BadgeCheck, Bookmark, Calendar, Globe, MapPin } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface Slot {
  id: string;
  slot_start: string;
  slot_end: string;
  consultation_type: string;
  timezone: string;
}

interface DoctorProfile {
  id: string;
  display_name: string;
  qualifications: string;
  specialty: string;
  experience_years: number | null;
  languages: string[];
  consultation_types: string[];
  consultation_fee: number | null;
  currency: string;
  city: string;
  state: string | null;
  clinic_address: string | null;
  bio: string | null;
  verification_status: string;
}

export default function DoctorProfilePage() {
  const params = useParams();
  const id = params?.id as string;
  const { pushToast, user } = useApp();
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/doctors/${id}`)
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok) setError(d.error || 'Doctor unavailable');
        else {
          setDoctor(d.doctor);
          setSlots(d.slots || []);
        }
      })
      .catch(() => setError('Failed to load profile'))
      .finally(() => setLoading(false));
  }, [id]);

  async function saveDoctor() {
    if (!user) {
      pushToast('info', 'Please sign in to save doctors.');
      return;
    }
    const res = await fetch('/api/trusted-contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'save_doctor', doctorId: id }),
    });
    if (res.ok) pushToast('success', 'Doctor saved to your dashboard.');
    else pushToast('error', 'Could not save doctor.');
  }

  if (loading) {
    return <div className="max-w-4xl mx-auto p-10 text-center text-slate-500">Loading doctor profile...</div>;
  }

  if (error || !doctor) {
    return (
      <div className="max-w-3xl mx-auto p-10 text-center space-y-4">
        <p className="text-rose-600 font-semibold">{error || 'Doctor not found'}</p>
        <Link href="/doctors" className="text-brand-600 hover:underline text-sm">
          ← Back to Doctor Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link href="/doctors" className="text-sm text-brand-600 hover:underline">
        ← Back to Doctor Directory
      </Link>

      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-soft space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold">{doctor.display_name}</h1>
              {doctor.verification_status === 'verified' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-tealcare-50 dark:bg-tealcare-950/60 text-tealcare-700 dark:text-tealcare-300 px-2.5 py-0.5 text-xs font-semibold">
                  <BadgeCheck className="w-4 h-4" /> Verified Credentials
                </span>
              )}
            </div>
            <p className="text-sm font-medium text-tealcare-600 dark:text-tealcare-400">
              {doctor.specialty} • {doctor.qualifications}
            </p>
            <div className="flex flex-wrap gap-4 text-xs text-slate-500 pt-1">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {doctor.city} {doctor.state ? `, ${doctor.state}` : ''}
              </span>
              <span className="inline-flex items-center gap-1">
                <Globe className="w-3.5 h-3.5" /> {doctor.languages.join(', ')}
              </span>
              {doctor.experience_years !== null && <span>{doctor.experience_years} yrs experience</span>}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={saveDoctor}
              className="rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Bookmark className="w-4 h-4" /> Save
            </button>
            <Link
              href={`/appointments/book?doctorId=${doctor.id}`}
              className="rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Calendar className="w-4 h-4" /> Book Appointment
            </Link>
          </div>
        </div>

        {doctor.bio && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {doctor.bio}
          </div>
        )}

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <h2 className="text-base font-semibold">Upcoming Available Slots</h2>
          {slots.length === 0 ? (
            <p className="text-sm text-slate-500">No open slots currently published by this doctor.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {slots.map((slot) => (
                <Link
                  key={slot.id}
                  href={`/appointments/book?doctorId=${doctor.id}&slotId=${slot.id}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 hover:border-brand-500 p-3 text-xs space-y-1 transition"
                >
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {new Date(slot.slot_start).toLocaleString()}
                  </p>
                  <p className="text-slate-500 capitalize">
                    {slot.consultation_type.replace('_', ' ')} • {slot.timezone}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
