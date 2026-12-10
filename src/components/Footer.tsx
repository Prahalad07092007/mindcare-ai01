'use client';

import React from 'react';
import Link from 'next/link';
import { HeartHandshake, PhoneCall, ShieldCheck } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function Footer() {
  const { t } = useApp();

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-600 to-tealcare-500 flex items-center justify-center text-white">
                <HeartHandshake className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-slate-900 dark:text-white">MindCare</span>
            </div>
            <p className="text-sm leading-relaxed">{t.brandTagline}</p>
            <div className="flex items-start gap-2 rounded-xl bg-brand-50 dark:bg-slate-900 p-3 text-xs text-slate-700 dark:text-slate-300 border border-brand-100 dark:border-slate-800">
              <ShieldCheck className="w-4 h-4 text-tealcare-600 shrink-0 mt-0.5" />
              <span>{t.safetyNotice}</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Care & Directory
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/doctors" className="hover:text-brand-600">Doctor Directory</Link></li>
              <li><Link href="/appointments/book" className="hover:text-brand-600">Book Appointment</Link></li>
              <li><Link href="/hospitals" className="hover:text-brand-600">Nearby Hospital Finder</Link></li>
              <li><Link href="/helplines" className="hover:text-brand-600">Mental Health Helplines</Link></li>
              <li><Link href="/emergency" className="hover:text-rose-600 font-medium">Emergency Support (24x7)</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              AI & Wellness Tools
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/ai-wellness" className="hover:text-brand-600">AI Wellness Center</Link></li>
              <li><Link href="/ai-wellness/chatbot" className="hover:text-brand-600">AI Mental Wellness Chatbot</Link></li>
              <li><Link href="/ai-wellness/voice-assessment" className="hover:text-brand-600">AI Voice Assessment</Link></li>
              <li><Link href="/ai-wellness/wellness-twin" className="hover:text-brand-600">Personal AI Wellness Twin</Link></li>
              <li><Link href="/wellness/mood" className="hover:text-brand-600">Mood Tracker</Link></li>
              <li><Link href="/wellness/journal" className="hover:text-brand-600">Private Journal</Link></li>
              <li><Link href="/wellness/planner" className="hover:text-brand-600">Daily Wellness Planner</Link></li>
              <li><Link href="/wellness/relaxation" className="hover:text-brand-600">Relaxation Room</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Resources & Legal
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about" className="hover:text-brand-600">About MindCare</Link></li>
              <li><Link href="/awareness" className="hover:text-brand-600">Awareness Center</Link></li>
              <li><Link href="/resources" className="hover:text-brand-600">Educational Articles</Link></li>
              <li><Link href="/community" className="hover:text-brand-600">Community Support</Link></li>
              <li><Link href="/faq" className="hover:text-brand-600">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-brand-600">Contact Us</Link></li>
              <li><Link href="/legal/privacy" className="hover:text-brand-600">Privacy Policy</Link></li>
              <li><Link href="/legal/terms" className="hover:text-brand-600">Terms & Conditions</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span>© {new Date().getFullYear()} MindCare. All rights reserved.</span>
            <span className="inline-flex items-center gap-1 text-tealcare-700 dark:text-tealcare-400 font-medium">
              <PhoneCall className="w-3.5 h-3.5" /> Tele-MANAS: 14416 | Emergency: 112
            </span>
          </div>
          <p className="text-slate-700 dark:text-slate-300 font-medium tracking-wide">
            Developed by Kishor M V
          </p>
        </div>
      </div>
    </footer>
  );
}
