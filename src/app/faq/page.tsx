import React from 'react';
import Link from 'next/link';

const FAQS = [
  {
    q: 'Does MindCare AI diagnose mental health conditions?',
    a: 'No. MindCare AI tools provide educational information, grounding exercises, and self-reflection support only. Only qualified human healthcare professionals can diagnose or treat medical conditions.',
  },
  {
    q: 'Are doctors on MindCare verified?',
    a: 'Yes. Doctors who register must submit their qualifications, registration/license number, and issuing council. Profiles remain hidden until an administrator verifies their credentials.',
  },
  {
    q: 'Who can read my Private Journal and AI conversations?',
    a: 'Only you. Journal entries and AI conversations are strictly scoped to your authenticated user ID with Supabase Row Level Security—neither doctors nor administrators can casually read them.',
  },
  {
    q: 'Which verified 24/7 helplines are listed for India?',
    a: 'MindCare lists official verified helplines including Tele-MANAS (14416 / 1800-891-4416), KIRAN (1800-599-0019), ERSS Emergency (112), NIMHANS Psychosocial Support (080-46110007), Vandrevala Foundation (+91 9999666555), and iCALL (+91 9152987821, Mon–Sat 8 AM–9 PM).',
  },
  {
    q: 'How does double-booking prevention work?',
    a: 'Appointments are confirmed inside an atomic PostgreSQL transaction using row-level slot locking (SELECT ... FOR UPDATE) and a unique active-slot database index.',
  },
];

export default function FaqPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Frequently Asked Questions</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Answers about privacy, healthcare safety, doctor verification, and emergency helplines.
        </p>
      </div>

      <div className="space-y-4">
        {FAQS.map((item) => (
          <div key={item.q} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2">
            <h2 className="text-base font-bold">{item.q}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>

      <div className="text-sm">
        Still have questions? <Link href="/contact" className="text-brand-600 font-semibold hover:underline">Contact Us →</Link>
      </div>
    </div>
  );
}
