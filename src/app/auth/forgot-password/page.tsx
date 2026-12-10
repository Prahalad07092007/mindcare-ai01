'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function ForgotPasswordPage() {
  const { pushToast } = useApp();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast('error', data.error || 'Unable to send reset link.');
      } else {
        setSentMessage(data.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-soft space-y-5">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-bold">Reset Password</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Enter your registered email address to receive a recovery link
          </p>
        </div>

        {sentMessage ? (
          <div className="rounded-xl bg-tealcare-50 dark:bg-tealcare-950/40 border border-tealcare-200 dark:border-tealcare-800 p-4 text-sm text-tealcare-900 dark:text-tealcare-200">
            {sentMessage}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-10 pr-3 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-brand-600 hover:bg-brand-700 text-white py-2.5 text-sm font-semibold"
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <div className="text-center text-sm">
          <Link href="/auth/login" className="text-brand-600 hover:underline font-medium">
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
