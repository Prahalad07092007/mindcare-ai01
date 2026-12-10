'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, Calendar, Globe, MapPin, Search, Sparkles, Stethoscope } from 'lucide-react';
import { SetupNotice } from '@/components/SetupNotice';

interface DoctorItem {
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
  bio: string | null;
  verification_status: string;
  is_sample: boolean;
}

export default function DoctorsDirectoryPage() {
  const [doctors, setDoctors] = useState<DoctorItem[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [specialty, setSpecialty] = useState('all');
  const [city, setCity] = useState('');
  const [language, setLanguage] = useState('');
  const [consultationType, setConsultationType] = useState('all');

  // AI Smart Doctor Match explanation
  const [matchReason, setMatchReason] = useState<string | null>(null);
  const [matchingAi, setMatchingAi] = useState(false);

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (specialty !== 'all') params.set('specialty', specialty);
      if (city) params.set('city', city);
      if (language) params.set('language', language);
      if (consultationType !== 'all') params.set('consultationType', consultationType);

      const res = await fetch(`/api/doctors?${params.toString()}`);
      const data = await res.json();
      setConfigured(data.configured !== false);
      setDoctors(data.doctors || []);
    } finally {
      setLoading(false);
    }
  }, [q, specialty, city, language, consultationType]);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  async function runSmartMatch() {
    setMatchingAi(true);
    setMatchReason(null);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: 'doctor_match',
          message: `Help me understand how to choose among doctors matching specialty=${specialty}, city=${city || 'any'}, language=${language || 'any'}, consultationType=${consultationType}.`,
        }),
      });
      const data = await res.json();
      setMatchReason(data.reply || data.error || 'Unable to generate matching guidance.');
    } finally {
      setMatchingAi(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-tealcare-50 dark:bg-tealcare-950/60 text-tealcare-700 dark:text-tealcare-300 px-3 py-1 text-xs font-semibold">
            <BadgeCheck className="w-4 h-4" /> Admin-Verified Professionals Only
          </span>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Doctor Directory</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Only mental healthcare professionals whose credentials have been verified by a MindCare administrator are listed publicly.
          </p>
        </div>
        <button
          type="button"
          onClick={runSmartMatch}
          disabled={matchingAi}
          className="inline-flex items-center gap-2 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white px-4 py-2.5 text-sm font-semibold transition self-start"
        >
          <Sparkles className="w-4 h-4" />
          {matchingAi ? 'Analyzing Preferences...' : 'AI Smart Matching Guide'}
        </button>
      </div>

      {!configured && (
        <SetupNotice
          title="Database Not Connected"
          message="Connect Supabase in .env.local to search live verified doctors. MindCare never displays fabricated doctors or unverified credentials."
          missingEnv={['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY']}
        />
      )}

      {matchReason && (
        <div className="rounded-2xl border border-lavender-200 dark:border-lavender-800 bg-lavender-50/70 dark:bg-lavender-950/30 p-5 text-sm space-y-1">
          <p className="font-semibold text-lavender-900 dark:text-lavender-200">
            AI Matching Guidance (Educational — Not Clinical Endorsement)
          </p>
          <p className="whitespace-pre-line text-slate-700 dark:text-slate-300">{matchReason}</p>
        </div>
      )}

      {/* Search & Filters */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, specialty..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="all">All Specialties</option>
          <option value="Psychiatry">Psychiatry</option>
          <option value="Clinical Psychology">Clinical Psychology</option>
          <option value="Counseling Psychology">Counseling Psychology</option>
          <option value="Child & Adolescent">Child & Adolescent</option>
        </select>
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Filter by city..."
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
        />
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="">Any Language</option>
          <option value="English">English</option>
          <option value="Kannada">Kannada</option>
          <option value="Hindi">Hindi</option>
        </select>
        <select
          value={consultationType}
          onChange={(e) => setConsultationType(e.target.value)}
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="all">All Consultation Types</option>
          <option value="video">Video Consultation</option>
          <option value="audio">Audio Consultation</option>
          <option value="in_person">In-Person Visit</option>
        </select>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-56 rounded-2xl bg-slate-200/70 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-3">
          <Stethoscope className="w-10 h-10 text-slate-400 mx-auto" />
          <h2 className="text-lg font-semibold">No Verified Doctors Match Your Filter Yet</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Doctors appear here once they register with valid credentials and receive administrator verification.
          </p>
          <Link href="/auth/register" className="inline-block rounded-xl bg-tealcare-600 text-white px-4 py-2 text-sm font-semibold">
            Register as a Doctor
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {doctors.map((doc) => (
            <div
              key={doc.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">{doc.display_name}</h2>
                    <p className="text-xs font-medium text-tealcare-700 dark:text-tealcare-400">
                      {doc.specialty}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-tealcare-50 dark:bg-tealcare-950/60 text-tealcare-700 dark:text-tealcare-300 px-2.5 py-0.5 text-[11px] font-semibold">
                    <BadgeCheck className="w-3.5 h-3.5" /> Verified
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400">{doc.qualifications}</p>

                <div className="flex flex-wrap gap-3 text-xs text-slate-500 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {doc.city}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5" /> {doc.languages.join(', ')}
                  </span>
                </div>

                {doc.consultation_fee !== null && (
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 pt-1">
                    {doc.currency} {doc.consultation_fee}
                  </p>
                )}
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Link
                  href={`/doctors/${doc.id}`}
                  className="flex-1 text-center rounded-xl border border-slate-300 dark:border-slate-700 py-2 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  View Profile
                </Link>
                <Link
                  href={`/appointments/book?doctorId=${doc.id}`}
                  className="flex-1 text-center rounded-xl bg-brand-600 hover:bg-brand-700 text-white py-2 text-xs font-semibold inline-flex items-center justify-center gap-1"
                >
                  <Calendar className="w-3.5 h-3.5" /> Book
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
