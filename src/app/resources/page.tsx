'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Clock, ExternalLink } from 'lucide-react';
import { EDUCATIONAL_ARTICLES, ArticleSeedItem } from '@/lib/data/verified-helplines';

export default function ResourcesListPage() {
  const [articles, setArticles] = useState<ArticleSeedItem[]>(EDUCATIONAL_ARTICLES);
  const [category, setCategory] = useState('all');

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== 'all') params.set('category', category);
    fetch(`/api/articles?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.articles) setArticles(d.articles);
      })
      .catch(() => {});
  }, [category]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-brand-600" /> Educational Articles & Resources
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Reviewed mental health education with transparent public-health references.
          </p>
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        >
          <option value="all">All Topics</option>
          <option value="stress">Stress</option>
          <option value="anxiety">Anxiety</option>
          <option value="depression">Depression</option>
          <option value="sleep">Sleep</option>
          <option value="family_support">Family Support</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {articles.map((art) => (
          <div key={art.slug} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="uppercase font-semibold text-tealcare-600">{art.category.replace('_', ' ')}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {art.read_time_minutes} min read
                </span>
              </div>
              <h2 className="text-xl font-bold">{art.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">{art.summary}</p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <Link href={`/resources/${art.slug}`} className="text-xs font-semibold text-brand-600 hover:underline">
                Read Full Article →
              </Link>
              {art.sources?.[0]?.url && (
                <a href={art.sources[0].url} target="_blank" rel="noreferrer" className="text-xs text-slate-500 hover:text-brand-600 inline-flex items-center gap-1">
                  Source <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
