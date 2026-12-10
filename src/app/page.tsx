'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Activity,
  BookOpen,
  Bot,
  CalendarCheck,
  HeartHandshake,
  MapPin,
  Mic,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  Wind,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { WellnessCompanionOrb } from '@/components/WellnessCompanionOrb';

export default function HomePage() {
  const { t } = useApp();

  const modules = [
    {
      href: '/doctors',
      title: 'Verified Doctor Directory',
      desc: 'Search verified psychiatrists, clinical psychologists, and counselors by specialty, language, and availability.',
      icon: Stethoscope,
      color: 'from-brand-500 to-brand-600',
    },
    {
      href: '/appointments/book',
      title: 'Atomic Appointment Booking',
      desc: 'Book, cancel, or reschedule video, audio, or in-person consultations with double-booking protection.',
      icon: CalendarCheck,
      color: 'from-tealcare-500 to-tealcare-600',
    },
    {
      href: '/hospitals',
      title: 'Live GPS Hospital Finder',
      desc: 'Locate nearby hospitals and mental healthcare centers using browser geolocation and interactive maps.',
      icon: MapPin,
      color: 'from-lavender-500 to-lavender-600',
    },
    {
      href: '/helplines',
      title: 'Verified Helpline Directory',
      desc: 'One-tap access to verified national & regional helplines including Tele-MANAS (14416) and KIRAN.',
      icon: PhoneCall,
      color: 'from-rose-500 to-rose-600',
    },
    {
      href: '/ai-wellness/chatbot',
      title: 'AI Mental Wellness Chatbot',
      desc: 'Multilingual supportive guidance in English, Kannada, and Hindi with built-in crisis safety routing.',
      icon: Bot,
      color: 'from-brand-500 to-tealcare-500',
    },
    {
      href: '/ai-wellness/voice-assessment',
      title: 'AI Voice Wellness Check-In',
      desc: 'Speak in your preferred language, review/edit your transcript, and receive non-diagnostic wellness insights.',
      icon: Mic,
      color: 'from-lavender-500 to-brand-500',
    },
    {
      href: '/wellness/mood',
      title: 'Mood, Sleep & Habit Tracker',
      desc: 'Track daily mood, stress levels, and sleep hours with visual weekly/monthly Recharts analytics.',
      icon: Activity,
      color: 'from-tealcare-500 to-emerald-600',
    },
    {
      href: '/wellness/journal',
      title: 'Strictly Private Journal',
      desc: 'Protected by database-level Row Level Security—your private reflections belong solely to you.',
      icon: BookOpen,
      color: 'from-slate-600 to-slate-800',
    },
    {
      href: '/wellness/relaxation',
      title: 'Virtual Relaxation Room',
      desc: 'Guided breathing timers, Web Audio nature ambience, meditation timers, and focus sessions.',
      icon: Wind,
      color: 'from-tealcare-400 to-lavender-500',
    },
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-10 pb-14 sm:pt-16 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-tealcare-200 dark:border-tealcare-800 bg-tealcare-50/80 dark:bg-tealcare-950/50 px-3.5 py-1.5 text-xs font-semibold text-tealcare-800 dark:text-tealcare-200">
              <ShieldCheck className="w-4 h-4 text-tealcare-600" />
              {t.hero.badge}
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              {t.hero.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/emergency"
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-5 py-3 text-sm font-semibold shadow-soft transition"
              >
                <PhoneCall className="w-4 h-4" />
                {t.hero.ctaEmergency}
              </Link>
              <Link
                href="/doctors"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-5 py-3 text-sm font-semibold shadow-soft transition"
              >
                <Stethoscope className="w-4 h-4" />
                {t.hero.ctaDoctors}
              </Link>
              <Link
                href="/ai-wellness"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 px-5 py-3 text-sm font-semibold transition"
              >
                <Sparkles className="w-4 h-4 text-lavender-600" />
                {t.hero.ctaAi}
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:col-span-5 space-y-4"
          >
            <WellnessCompanionOrb />

            <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/90 dark:bg-rose-950/30 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-rose-900 dark:text-rose-200">
                  {t.emergencyBanner.title}
                </h2>
                <span className="text-[11px] font-semibold uppercase tracking-wider bg-rose-600 text-white px-2 py-0.5 rounded-full">
                  Verified 24x7
                </span>
              </div>
              <p className="text-xs text-rose-800 dark:text-rose-300 leading-relaxed">
                Tele-MANAS (Govt. of India): <strong>14416</strong> or <strong>1800-891-4416</strong> •
                KIRAN: <strong>1800-599-0019</strong> • Emergency: <strong>112</strong>
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="tel:14416"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-2 text-xs font-semibold"
                >
                  <PhoneCall className="w-3.5 h-3.5" /> {t.emergencyBanner.callTeleManas}
                </a>
                <a
                  href="tel:112"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 dark:border-rose-700 bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-300 px-3.5 py-2 text-xs font-semibold"
                >
                  {t.emergencyBanner.callEmergency}
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Core Platform Modules */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Complete Mental Healthcare & Wellness Ecosystem
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Every feature is connected to real backend workflows, privacy controls, and healthcare safety guardrails.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="group rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card hover:shadow-soft hover:border-brand-300 dark:hover:border-brand-700 transition flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${mod.color} text-white flex items-center justify-center shadow-sm`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition">
                    {mod.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {mod.desc}
                  </p>
                </div>
                <span className="mt-4 text-xs font-semibold text-brand-600 dark:text-brand-400">
                  Open module →
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Role Portals + Awareness */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-brand-600 dark:text-brand-400 font-semibold text-sm">
              <HeartHandshake className="w-4 h-4" /> For Patients
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Patient Wellness Portal</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Manage appointments, mood history, private journal, wellness goals, trusted contacts, and consent settings.
            </p>
            <Link href="/dashboard/patient" className="inline-block text-sm font-semibold text-brand-600 hover:underline">
              Go to Patient Dashboard →
            </Link>
          </div>

          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-tealcare-600 dark:text-tealcare-400 font-semibold text-sm">
              <Stethoscope className="w-4 h-4" /> For Verified Doctors
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Doctor Care Workspace</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Submit credentials for verification, manage availability slots, view patient-consented summaries, and add follow-up notes.
            </p>
            <Link href="/dashboard/doctor" className="inline-block text-sm font-semibold text-tealcare-600 hover:underline">
              Go to Doctor Dashboard →
            </Link>
          </div>

          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-lavender-600 dark:text-lavender-400 font-semibold text-sm">
              <Users className="w-4 h-4" /> Awareness & Community
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Learn Without Stigma</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Explore evidence-based articles, family support guides, CBT learning tools, and an anonymous moderated community.
            </p>
            <Link href="/awareness" className="inline-block text-sm font-semibold text-lavender-600 hover:underline">
              Explore Awareness Center →
            </Link>
          </div>
        </div>
      </section>

      {/* Subtle Bottom Section Developer Credit */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
        <div className="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 py-5 px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            MindCare — Built with privacy-first architecture, verified helpline directories, and AI safety guardrails.
          </p>
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Developed by Kishor M V
          </span>
        </div>
      </section>
    </div>
  );
}
