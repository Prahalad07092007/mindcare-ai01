import React from 'react';
import Link from 'next/link';
import { Code2, HeartHandshake, Lock, ShieldCheck, Stethoscope } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 px-3 py-1 text-xs font-semibold">
          <HeartHandshake className="w-3.5 h-3.5" /> About MindCare
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          Accessible Mental Health Awareness, Verified Care & Emergency Helplines
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          MindCare is a full-stack mental healthcare awareness and helpline directory platform designed to reduce stigma, simplify finding verified professionals and nearby hospitals, and provide safe, consent-driven wellness tools.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2">
          <ShieldCheck className="w-6 h-6 text-tealcare-600" />
          <h2 className="text-lg font-semibold">Healthcare AI Safety</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            AI tools offer educational wellness support only—never diagnoses, prescriptions, or unverified crisis risk scores.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2">
          <Lock className="w-6 h-6 text-brand-600" />
          <h2 className="text-lg font-semibold">Strict Privacy & RLS</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Private journals and AI chats are protected by Supabase Row Level Security. Doctors only view patient records when explicitly authorized.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2">
          <Stethoscope className="w-6 h-6 text-lavender-600" />
          <h2 className="text-lg font-semibold">Verified Care Directory</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Doctors undergo administrative credential review before appearing in search results, alongside verified national helplines.
          </p>
        </div>
      </div>

      {/* Dedicated Developer Section */}
      <section className="rounded-3xl border border-brand-200/80 dark:border-slate-800 bg-gradient-to-br from-brand-50/70 via-white to-tealcare-50/70 dark:from-slate-900 dark:to-slate-900 p-8 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-300">
          <Code2 className="w-4 h-4" /> Platform Engineering & Architecture
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Developer</h2>
        <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
          Developed by Kishor M V
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
          Architected and engineered as a modern, accessible, multilingual mental healthcare awareness, appointment management, and helpline directory web application using Next.js, TypeScript, Tailwind CSS, Supabase PostgreSQL with Row Level Security, OpenStreetMap geolocation services, and Google Gemini AI with healthcare safety guardrails.
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/helplines" className="rounded-xl bg-brand-600 text-white px-5 py-2.5 text-sm font-semibold">
          Browse Helplines
        </Link>
        <Link href="/doctors" className="rounded-xl border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold">
          Find Verified Doctors
        </Link>
      </div>
    </div>
  );
}
