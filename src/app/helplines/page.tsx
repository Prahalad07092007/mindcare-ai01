'use client';

import React, { useEffect, useState } from 'react';
import { ExternalLink, PhoneCall, Search } from 'lucide-react';
import { VERIFIED_INDIA_HELPLINES, HelplineItem } from '@/lib/data/verified-helplines';

export default function HelplinesDirectoryPage() {
  const [helplines, setHelplines] = useState<HelplineItem[]>(VERIFIED_INDIA_HELPLINES);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category !== 'all') params.set('category', category);
    fetch(`/api/helplines?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.helplines) setHelplines(d.helplines);
      })
      .catch(() => {});
  }, [q, category]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Verified Mental Health Helpline Directory</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Verified national and regional mental health and crisis support lines with language and availability details.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by helpline name, language (e.g., Kannada, Hindi), or region..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="all">All Categories</option>
          <option value="mental_health">Mental Health Support</option>
          <option value="emergency">Unified Emergency</option>
          <option value="suicide_prevention">Crisis & Suicide Prevention</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {helplines.map((h) => (
          <div
            key={h.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-4 shadow-card"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold">{h.name}</h2>
                  <p className="text-xs text-slate-500">{h.organization}</p>
                </div>
                <span className="rounded-full bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 px-2.5 py-0.5 text-[11px] font-semibold">
                  {h.toll_free ? 'Toll-Free' : 'Standard Rate'}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">{h.description}</p>
              <div className="text-xs text-slate-500 space-y-1 pt-1">
                <p><strong>Availability:</strong> {h.availability_hours}</p>
                <p><strong>Languages:</strong> {h.languages.join(', ')}</p>
                <p><strong>Region:</strong> {h.region}, {h.country}</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <a
                href={`tel:${h.phone}`}
                className="inline-flex items-center gap-2 rounded-xl bg-tealcare-600 hover:bg-tealcare-700 text-white px-4 py-2 text-sm font-semibold"
              >
                <PhoneCall className="w-4 h-4" /> {h.phone}
              </a>
              {h.source_url && (
                <a href={h.source_url} target="_blank" rel="noreferrer" className="text-xs text-brand-600 hover:underline inline-flex items-center gap-1">
                  Verify Source <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
