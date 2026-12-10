'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { User } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function UserProfilePage() {
  const { user, refreshUser, pushToast } = useApp();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'kn' | 'hi'>('en');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone || '');
      setCity(user.city || '');
      setState(user.state || '');
      setPreferredLanguage(user.preferredLanguage);
    }
  }, [user]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/privacy', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileUpdate: { fullName, phone: phone || null, city: city || null, state: state || null, preferredLanguage },
        }),
      });
      if (res.ok) {
        await refreshUser();
        pushToast('success', 'Profile updated.');
      } else pushToast('error', 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto p-12 text-center space-y-3">
        <h1 className="text-2xl font-bold">Sign in to manage your profile</h1>
        <Link href="/auth/login" className="inline-block rounded-xl bg-brand-600 text-white px-5 py-2 text-sm font-semibold">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <User className="w-7 h-7 text-brand-600" /> Your Profile
        </h1>
        <Link href="/settings/privacy" className="text-xs font-semibold text-brand-600 hover:underline">
          Privacy & Consent Settings →
        </Link>
      </div>

      <form onSubmit={saveProfile} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-soft">
        <div>
          <label className="block text-xs font-medium mb-1">Email (Account ID)</label>
          <input disabled value={user.email} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 px-3 py-2 text-sm opacity-75" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Full Name</label>
          <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Preferred Language</label>
            <select value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value as 'en' | 'kn' | 'hi')} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm">
              <option value="en">English</option>
              <option value="kn">Kannada</option>
              <option value="hi">Hindi</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">City</label>
            <input value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">State</label>
            <input value={state} onChange={(e) => setState(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm" />
          </div>
        </div>
        <button type="submit" disabled={saving} className="rounded-xl bg-brand-600 text-white px-5 py-2.5 text-sm font-semibold">
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
