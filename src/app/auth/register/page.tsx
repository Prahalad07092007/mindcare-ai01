'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Stethoscope, User } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SetupNotice } from '@/components/SetupNotice';

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser, pushToast, supabaseConfigured } = useApp();
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'kn' | 'hi'>('en');

  // Doctor credential fields
  const [qualifications, setQualifications] = useState('');
  const [specialty, setSpecialty] = useState('Clinical Psychology');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [issuingCouncil, setIssuingCouncil] = useState('');
  const [experienceYears, setExperienceYears] = useState('3');
  const [consultationFee, setConsultationFee] = useState('800');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          fullName,
          email,
          password,
          phone,
          city,
          preferredLanguage,
          ...(role === 'doctor'
            ? {
                qualifications,
                specialty,
                licenseNumber,
                issuingCouncil,
                experienceYears: Number(experienceYears),
                consultationFee: Number(consultationFee),
              }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed.');
        return;
      }
      pushToast('success', data.message);
      if (data.requiresEmailConfirmation) {
        router.push('/auth/login');
      } else {
        await refreshUser();
        router.push(role === 'doctor' ? '/dashboard/doctor' : '/dashboard/patient');
      }
    } catch {
      setError('Network error while creating account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-10 space-y-6">
      {!supabaseConfigured && (
        <SetupNotice
          title="Supabase Registration Setup Required"
          message="Configure Supabase credentials in .env.local and run migrations in supabase/migrations/ to register real accounts."
        />
      )}

      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-soft space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Create MindCare Account</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Choose Patient or Healthcare Professional (Doctors require admin verification)
          </p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole('patient')}
            className={`rounded-xl border p-3 text-sm font-semibold flex items-center justify-center gap-2 transition ${
              role === 'patient'
                ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <User className="w-4 h-4" /> Patient
          </button>
          <button
            type="button"
            onClick={() => setRole('doctor')}
            className={`rounded-xl border p-3 text-sm font-semibold flex items-center justify-center gap-2 transition ${
              role === 'doctor'
                ? 'border-tealcare-600 bg-tealcare-50 text-tealcare-700 dark:bg-tealcare-950/60 dark:text-tealcare-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Stethoscope className="w-4 h-4" /> Doctor / Counselor
          </button>
        </div>

        {error && (
          <div role="alert" className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3 text-sm text-rose-700 dark:text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Full Name *</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={role === 'doctor' ? 'Dr. Asha Rao' : 'Your full name'}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Password (min 8 chars) *</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Phone (for SMS reminders)</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">City</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Preferred Language</label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as 'en' | 'kn' | 'hi')}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                <option value="en">English</option>
                <option value="kn">Kannada (ಕನ್ನಡ)</option>
                <option value="hi">Hindi (हिन्दी)</option>
              </select>
            </div>
          </div>

          {role === 'doctor' && (
            <div className="rounded-2xl border border-tealcare-200 dark:border-tealcare-800 bg-tealcare-50/50 dark:bg-tealcare-950/20 p-4 space-y-3">
              <p className="text-xs font-semibold text-tealcare-800 dark:text-tealcare-200">
                Professional Verification Details (Reviewed by Admin before public listing)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Qualifications *</label>
                  <input
                    required
                    value={qualifications}
                    onChange={(e) => setQualifications(e.target.value)}
                    placeholder="MD Psychiatry / M.Phil Clinical Psychology"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Specialty *</label>
                  <select
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  >
                    <option>Psychiatry</option>
                    <option>Clinical Psychology</option>
                    <option>Counseling Psychology</option>
                    <option>Child & Adolescent Psychiatry</option>
                    <option>Addiction & Rehabilitation</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Registration / License Number *</label>
                  <input
                    required
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder="KMC-XXXXX / RCI-XXXXX"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Issuing Council *</label>
                  <input
                    required
                    value={issuingCouncil}
                    onChange={(e) => setIssuingCouncil(e.target.value)}
                    placeholder="NMC / RCI / State Medical Council"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Experience (Years)</label>
                  <input
                    type="number"
                    min={0}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Consultation Fee (INR)</label>
                  <input
                    type="number"
                    min={0}
                    value={consultationFee}
                    onChange={(e) => setConsultationFee(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-tealcare-600 hover:bg-tealcare-700 disabled:opacity-50 text-white py-2.5 text-sm font-semibold transition"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 dark:text-slate-400">
          Already registered?{' '}
          <Link href="/auth/login" className="font-semibold text-brand-600 hover:underline">
            Sign in
          </Link>
        </p>

        <p className="text-center text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          Developed by Kishor M V
        </p>
      </div>
    </div>
  );
}
