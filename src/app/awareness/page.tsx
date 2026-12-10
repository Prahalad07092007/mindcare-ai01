import React from 'react';
import Link from 'next/link';
import { BookOpen, HeartHandshake, PhoneCall, ShieldCheck, Users } from 'lucide-react';
import { EDUCATIONAL_ARTICLES } from '@/lib/data/verified-helplines';

export default function AwarenessCenterPage() {
  const topics = [
    { title: 'Stress Education', slug: 'understanding-stress-and-nervous-system', desc: 'Understand stress physiology and grounding habits.' },
    { title: 'Anxiety Awareness', slug: 'anxiety-awareness-and-grounding', desc: 'Calm racing thoughts with evidence-based techniques.' },
    { title: 'Sleep Hygiene', slug: 'sleep-hygiene-and-emotional-wellbeing', desc: 'Build restorative evening routines.' },
    { title: 'Depression Awareness', slug: 'depression-awareness-reducing-stigma', desc: 'Recognize persistent low mood and compassionate care options.' },
    { title: 'Family Support Guide', slug: 'supporting-a-loved-one-without-judgment', desc: 'Listen without judgment and encourage professional help.' },
    { title: 'When to Seek Help', slug: 'recognizing-when-to-seek-professional-help', desc: 'Signs that speaking with a verified doctor or counselor helps.' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-tealcare-50 dark:bg-tealcare-950/60 text-tealcare-700 dark:text-tealcare-300 px-3 py-1 text-xs font-semibold">
          <BookOpen className="w-4 h-4" /> Evidence-Informed Education Without Stigma
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold">Mental Health Awareness Center</h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          Learn about stress, anxiety, sleep, emotional well-being, self-care, and supporting loved ones. Content is educational and cites reviewed public-health sources—never a personal diagnosis.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {topics.map((t) => (
          <Link
            key={t.slug}
            href={`/resources/${t.slug}`}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card hover:border-brand-400 transition space-y-2"
          >
            <h2 className="text-lg font-bold">{t.title}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">{t.desc}</p>
            <span className="inline-block text-xs font-semibold text-brand-600 pt-2">Read guide →</span>
          </Link>
        ))}
      </div>

      {/* Family Support Highlight */}
      <section className="rounded-3xl border border-lavender-200 dark:border-lavender-900 bg-lavender-50/50 dark:bg-lavender-950/20 p-7 space-y-3">
        <div className="flex items-center gap-2 text-lavender-700 dark:text-lavender-300 font-bold">
          <Users className="w-5 h-5" /> Family Support Educational Guide
        </div>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          Supporting someone emotionally means listening without judgment, respecting their privacy and autonomy, encouraging qualified professional care, and remembering that a person’s private journals or health data belong strictly to them unless explicitly consented.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link href="/resources" className="rounded-xl bg-brand-600 text-white px-4 py-2 text-xs font-semibold">
            Browse All Articles ({EDUCATIONAL_ARTICLES.length}+)
          </Link>
          <Link href="/faq" className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold">
            Read Frequently Asked Questions
          </Link>
          <Link href="/helplines" className="rounded-xl border border-rose-300 text-rose-700 dark:text-rose-300 px-4 py-2 text-xs font-semibold inline-flex items-center gap-1">
            <PhoneCall className="w-3.5 h-3.5" /> Helpline Directory
          </Link>
        </div>
      </section>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
        <ShieldCheck className="w-5 h-5 text-tealcare-600 shrink-0" />
        <span>
          If you or a loved one needs professional care, connect with verified doctors or call Tele-MANAS (14416). <HeartHandshake className="inline w-3.5 h-3.5 ml-1" />
        </span>
      </div>
    </div>
  );
}
