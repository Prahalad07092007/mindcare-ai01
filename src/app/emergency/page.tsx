'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ExternalLink, MapPin, PhoneCall, ShieldAlert, Users } from 'lucide-react';
import { VERIFIED_INDIA_HELPLINES, HelplineItem } from '@/lib/data/verified-helplines';
import { useApp } from '@/context/AppContext';

export default function EmergencySupportPage() {
  const { user } = useApp();
  const [helplines, setHelplines] = useState<HelplineItem[]>(VERIFIED_INDIA_HELPLINES);
  const [trustedContacts, setTrustedContacts] = useState<{ id: string; name: string; relationship: string; phone: string }[]>([]);

  useEffect(() => {
    fetch('/api/helplines')
      .then((r) => r.json())
      .then((d) => {
        if (d.helplines?.length) setHelplines(d.helplines);
      })
      .catch(() => {});

    if (user) {
      fetch('/api/trusted-contacts')
        .then((r) => r.json())
        .then((d) => setTrustedContacts(d.contacts || []))
        .catch(() => {});
    }
  }, [user]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-rose-700 via-rose-600 to-brand-700 text-white p-7 sm:p-10 shadow-soft space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          <ShieldAlert className="w-4 h-4" /> Verified Emergency & Crisis Support
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold">You Are Not Alone — Immediate Human Support Is Available</h1>
        <p className="text-sm sm:text-base text-rose-50 max-w-2xl">
          If you or someone near you is in immediate danger or experiencing severe emotional distress, please contact a verified emergency service or speak with a trained human counselor right now.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <a href="tel:112" className="inline-flex items-center gap-2 rounded-xl bg-white text-rose-700 px-5 py-3 text-sm font-bold shadow">
            <PhoneCall className="w-4 h-4" /> Call Emergency 112 (24x7)
          </a>
          <a href="tel:14416" className="inline-flex items-center gap-2 rounded-xl bg-rose-900/50 hover:bg-rose-900/70 border border-white/30 text-white px-5 py-3 text-sm font-bold">
            <PhoneCall className="w-4 h-4" /> Call Tele-MANAS 14416 (24x7)
          </a>
          <Link href="/hospitals" className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 text-white px-5 py-3 text-sm font-semibold">
            <MapPin className="w-4 h-4" /> Find Nearby Emergency Hospital
          </Link>
        </div>
      </div>

      {/* Trusted Personal Contacts */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Users className="w-5 h-5 text-brand-600" /> Your Trusted Contacts
          </h2>
          <Link href="/dashboard/patient" className="text-xs font-semibold text-brand-600 hover:underline">
            Manage Contacts →
          </Link>
        </div>
        {trustedContacts.length === 0 ? (
          <p className="text-sm text-slate-500">
            {user
              ? 'No trusted contacts saved yet. Add a family member or friend in your Patient Dashboard for quick calling.'
              : 'Sign in to view your personal saved emergency contacts.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {trustedContacts.map((c) => (
              <a
                key={c.id}
                href={`tel:${c.phone}`}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-brand-500 flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-sm">{c.name}</p>
                  <p className="text-xs text-slate-500">{c.relationship}</p>
                </div>
                <PhoneCall className="w-4 h-4 text-tealcare-600" />
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Verified Helplines Grid */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Verified National & Regional Helplines (India)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {helplines.map((h) => (
            <div
              key={h.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">{h.name}</h3>
                    <p className="text-xs text-slate-500">{h.organization}</p>
                  </div>
                  <span className="rounded-full bg-tealcare-50 dark:bg-tealcare-950/60 text-tealcare-700 dark:text-tealcare-300 px-2.5 py-0.5 text-[11px] font-semibold shrink-0">
                    {h.is_24x7 ? 'Verified 24x7' : 'Verified Hours'}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{h.description}</p>
                <p className="text-xs text-slate-500">
                  <strong>Hours:</strong> {h.availability_hours} • <strong>Languages:</strong> {h.languages.join(', ')}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <a
                  href={`tel:${h.phone}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-sm font-bold"
                >
                  <PhoneCall className="w-4 h-4" /> Call {h.phone}
                </a>
                {h.source_url && (
                  <a
                    href={h.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-brand-600 hover:underline"
                  >
                    Official Source <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400">
        <AlertCircle className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
        <span>
          Helpline numbers and operating hours listed above are sourced from official government and institutional portals. MindCare administrators can update directory records as public services evolve.
        </span>
      </div>
    </div>
  );
}
