'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CalendarCheck, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SetupNotice } from '@/components/SetupNotice';

interface DoctorOption {
  id: string;
  display_name: string;
  specialty: string;
  city: string;
  consultation_types: string[];
}

interface SlotOption {
  id: string;
  slot_start: string;
  slot_end: string;
  consultation_type: string;
  timezone: string;
}

function AppointmentBookingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, pushToast, supabaseConfigured } = useApp();

  const [doctors, setDoctors] = useState<DoctorOption[]>([]);
  const [doctorId, setDoctorId] = useState(searchParams?.get('doctorId') || '');
  const [slots, setSlots] = useState<SlotOption[]>([]);
  const [slotId, setSlotId] = useState(searchParams?.get('slotId') || '');
  const [consultationType, setConsultationType] = useState<'video' | 'audio' | 'in_person'>('video');
  const [reason, setReason] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    booking_code: string;
    status: string;
    details?: string[];
  } | null>(null);

  useEffect(() => {
    fetch('/api/doctors')
      .then((r) => r.json())
      .then((d) => setDoctors(d.doctors || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!doctorId) {
      setSlots([]);
      return;
    }
    fetch(`/api/doctors/${doctorId}`)
      .then((r) => r.json())
      .then((d) => setSlots(d.slots || []))
      .catch(() => setSlots([]));
  }, [doctorId]);

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      pushToast('info', 'Please sign in to confirm an appointment.');
      router.push('/auth/login');
      return;
    }
    if (!doctorId || !slotId) {
      pushToast('error', 'Please select a verified doctor and an available time slot.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doctorId,
          slotId,
          consultationType,
          reason,
          patientPhone: phone || undefined,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast('error', data.error || 'Booking failed.');
        return;
      }
      setConfirmedBooking({
        booking_code: data.appointment.booking_code,
        status: data.appointment.status,
        details: data.notifications?.details,
      });
      pushToast('success', `Appointment confirmed: ${data.appointment.booking_code}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Book an Appointment</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Database-locked atomic slot booking prevents double-booking and sends verified notifications.
        </p>
      </div>

      {!supabaseConfigured && (
        <SetupNotice
          title="Supabase Booking Backend Required"
          message="Configure Supabase in .env.local and run supabase/migrations/003_atomic_booking.sql to enable live bookings."
        />
      )}

      {confirmedBooking ? (
        <div className="rounded-3xl border border-tealcare-300 dark:border-tealcare-800 bg-tealcare-50/70 dark:bg-tealcare-950/30 p-8 space-y-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-tealcare-600" />
            <div>
              <h2 className="text-xl font-bold">Appointment Confirmed in Database</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Booking ID: <strong className="font-mono">{confirmedBooking.booking_code}</strong> • Status:{' '}
                <strong className="uppercase">{confirmedBooking.status}</strong>
              </p>
            </div>
          </div>
          {confirmedBooking.details && confirmedBooking.details.length > 0 && (
            <div className="rounded-xl bg-white dark:bg-slate-900 p-3 text-xs space-y-1 border border-slate-200 dark:border-slate-800">
              <p className="font-semibold">Notification Dispatch Report:</p>
              {confirmedBooking.details.map((line, idx) => (
                <p key={idx} className="text-slate-600 dark:text-slate-400">• {line}</p>
              ))}
            </div>
          )}
          <div className="flex gap-3">
            <Link href="/dashboard/patient" className="rounded-xl bg-brand-600 text-white px-4 py-2 text-sm font-semibold">
              View in Patient Dashboard
            </Link>
            <button
              type="button"
              onClick={() => setConfirmedBooking(null)}
              className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold"
            >
              Book Another
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleBook}
          className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-soft space-y-5"
        >
          <div>
            <label className="block text-sm font-medium mb-1.5">1. Select Verified Doctor *</label>
            <select
              required
              value={doctorId}
              onChange={(e) => {
                setDoctorId(e.target.value);
                setSlotId('');
              }}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm"
            >
              <option value="">-- Choose a verified doctor --</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.display_name} — {d.specialty} ({d.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">2. Select Available Time Slot *</label>
            {slots.length === 0 ? (
              <p className="text-xs text-slate-500 rounded-xl bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
                {doctorId
                  ? 'No open future slots found for this doctor yet.'
                  : 'Select a doctor above to view available time slots.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {slots.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlotId(s.id)}
                    className={`rounded-xl border p-3 text-left text-xs transition ${
                      slotId === s.id
                        ? 'border-brand-600 bg-brand-50 dark:bg-brand-950/60 ring-2 ring-brand-500/30'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <p className="font-semibold">{new Date(s.slot_start).toLocaleString()}</p>
                    <p className="text-slate-500 capitalize">
                      {s.consultation_type.replace('_', ' ')} • {s.timezone}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">3. Consultation Type</label>
              <select
                value={consultationType}
                onChange={(e) => setConsultationType(e.target.value as 'video' | 'audio' | 'in_person')}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm"
              >
                <option value="video">Video Consultation</option>
                <option value="audio">Audio Consultation</option>
                <option value="in_person">In-Person Visit</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Phone for SMS Reminder (Optional)</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">4. Consultation Topic / Notes (Optional)</label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Briefly share what you would like to discuss..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !slotId}
            className="w-full rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
          >
            <CalendarCheck className="w-4 h-4" />
            {submitting ? 'Confirming Atomic Slot...' : 'Confirm Appointment'}
          </button>
        </form>
      )}
    </div>
  );
}

export default function AppointmentBookingPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading booking form...</div>}>
      <AppointmentBookingContent />
    </Suspense>
  );
}
