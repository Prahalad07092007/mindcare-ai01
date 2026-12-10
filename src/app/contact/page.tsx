'use client';

import React, { useState } from 'react';
import { Mail, PhoneCall, Send } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function ContactPage() {
  const { pushToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    pushToast('info', 'Contact message recorded. For urgent medical or emotional support, please call 14416 or 112.');
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Contact MindCare</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          For platform feedback, helpline directory corrections, or doctor verification inquiries. Do not use this form for emergencies.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-bold">Support & Urgent Help</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            If you or someone you know needs immediate emotional support, contact verified 24x7 human helplines directly:
          </p>
          <div className="space-y-2 text-sm">
            <p className="flex items-center gap-2 font-semibold text-rose-600">
              <PhoneCall className="w-4 h-4" /> Tele-MANAS (India): 14416 / 1800-891-4416
            </p>
            <p className="flex items-center gap-2 font-semibold text-brand-600">
              <PhoneCall className="w-4 h-4" /> KIRAN Helpline: 1800-599-0019
            </p>
            <p className="flex items-center gap-2 text-slate-500">
              <Mail className="w-4 h-4" /> Platform inquiries via this form
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          {submitted ? (
            <div className="rounded-xl bg-tealcare-50 dark:bg-tealcare-950/40 p-4 text-sm text-tealcare-900 dark:text-tealcare-200">
              Thank you, {name}. Your inquiry has been noted.
            </div>
          ) : (
            <>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm" />
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your Email" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm" />
              <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm" />
              <button type="submit" className="w-full rounded-xl bg-brand-600 text-white py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2">
                <Send className="w-4 h-4" /> Send Message
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
