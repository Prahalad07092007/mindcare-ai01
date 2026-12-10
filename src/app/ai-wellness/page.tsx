import React from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Bot,
  Brain,
  ClipboardCheck,
  Mic,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { WellnessCompanionOrb } from '@/components/WellnessCompanionOrb';

export default function AIWellnessCenterPage() {
  const tools = [
    {
      href: '/ai-wellness/chatbot',
      title: 'AI Mental Wellness Chatbot',
      desc: 'Supportive multilingual conversations, breathing & grounding exercises, sleep education, and crisis routing.',
      icon: Bot,
    },
    {
      href: '/ai-wellness/voice-assessment',
      title: 'AI Voice Wellness Assessment',
      desc: 'Record voice reflections with speech-to-text, edit your transcript, and receive educational wellness insights.',
      icon: Mic,
    },
    {
      href: '/ai-wellness/wellness-twin',
      title: 'Personal AI Wellness Twin',
      desc: 'Understand your self-reported mood, sleep, activity, and optional wearable patterns over time.',
      icon: Sparkles,
    },
    {
      href: '/ai-wellness/cbt',
      title: 'AI CBT Learning Companion',
      desc: 'Educational thought-reframing worksheets and emotion reflection exercises (learning tool, not therapy).',
      icon: Brain,
    },
    {
      href: '/ai-wellness/consultation-prep',
      title: 'AI Consultation Preparation Assistant',
      desc: 'Organize questions, topics, and a patient-approved summary before meeting your verified doctor.',
      icon: ClipboardCheck,
    },
    {
      href: '/ai-wellness/knowledge',
      title: 'AI Mental Health Knowledge Assistant',
      desc: 'Ask educational questions grounded in reviewed public-health resources like WHO, NIMHANS, and Tele-MANAS.',
      icon: BookOpen,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender-50 dark:bg-lavender-950/60 text-lavender-700 dark:text-lavender-300 px-3 py-1 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" /> AI Healthcare Safety Guardrails Active
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          MindCare AI Wellness Center
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          Every AI module is built for mental health education, reflection, and navigation—never medical diagnosis, treatment, or voice/biometric disorder detection.
        </p>
      </div>

      <WellnessCompanionOrb />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.href}
              href={tool.href}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card hover:border-brand-400 transition flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-300 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold">{tool.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">{tool.desc}</p>
              </div>
              <span className="text-xs font-semibold text-brand-600">Open tool →</span>
            </Link>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <UserCheck className="w-5 h-5 text-tealcare-600 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Need professional clinical care? Browse verified psychiatrists and clinical psychologists in our Doctor Directory or call Tele-MANAS at <strong>14416</strong>.
          </p>
        </div>
        <Link href="/doctors" className="rounded-xl bg-tealcare-600 text-white px-4 py-2 text-xs font-semibold shrink-0">
          Find Verified Doctors
        </Link>
      </div>
    </div>
  );
}
