'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Wind } from 'lucide-react';

const MESSAGES = [
  'Take one slow breath in through your nose and gently exhale.',
  'Small consistent steps matter more than perfection today.',
  'Check in with your mood, hydration, or sleep whenever you are ready.',
  'Support is always available—verified professionals and helplines are one click away.',
];

export function WellnessCompanionOrb({ compact = false }: { compact?: boolean }) {
  const [msgIndex, setMsgIndex] = useState(0);
  const [breathing, setBreathing] = useState(false);
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');

  useEffect(() => {
    if (!breathing) return;
    const sequence: ('Inhale' | 'Hold' | 'Exhale')[] = ['Inhale', 'Hold', 'Exhale'];
    let i = 0;
    const timer = setInterval(() => {
      i = (i + 1) % sequence.length;
      setPhase(sequence[i]);
    }, 4000);
    return () => clearInterval(timer);
  }, [breathing]);

  return (
    <div
      className={`rounded-3xl border border-brand-100 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md shadow-soft ${
        compact ? 'p-5' : 'p-6 sm:p-8'
      }`}
    >
      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Lightweight 3D-inspired animated wellness orb */}
        <div className="relative flex items-center justify-center w-32 h-32 shrink-0">
          <motion.div
            animate={{
              scale: breathing ? (phase === 'Inhale' ? 1.22 : phase === 'Hold' ? 1.22 : 0.92) : [1, 1.07, 1],
            }}
            transition={{
              duration: breathing ? 3.8 : 4,
              repeat: breathing ? 0 : Infinity,
              ease: 'easeInOut',
            }}
            className="w-28 h-28 rounded-full bg-gradient-to-br from-brand-400 via-tealcare-400 to-lavender-400 shadow-lg flex items-center justify-center relative"
          >
            <div className="w-20 h-20 rounded-full bg-white/25 backdrop-blur-sm flex flex-col items-center justify-center text-white text-center px-2">
              <div className="flex gap-2.5 mb-1">
                <span className="w-2 h-2 rounded-full bg-white" />
                <span className="w-2 h-2 rounded-full bg-white" />
              </div>
              <div className="w-4 h-2 border-b-2 border-white rounded-full" />
              {breathing && <span className="text-[11px] font-semibold mt-1">{phase}</span>}
            </div>
          </motion.div>
        </div>

        <div className="flex-1 space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-tealcare-700 dark:text-tealcare-300 bg-tealcare-50 dark:bg-tealcare-950/60 px-2.5 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" /> Interactive Wellness Companion
          </div>
          <p className="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
            “{MESSAGES[msgIndex]}”
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <button
              type="button"
              onClick={() => setBreathing((b) => !b)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-tealcare-600 hover:bg-tealcare-700 text-white px-3.5 py-2 text-xs font-semibold transition"
            >
              <Wind className="w-3.5 h-3.5" />
              {breathing ? 'Stop Breathing Guide' : '4-4-4 Guided Breathing'}
            </button>
            <button
              type="button"
              onClick={() => setMsgIndex((i) => (i + 1) % MESSAGES.length)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Next Prompt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
