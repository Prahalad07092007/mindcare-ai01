import React from 'react';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { EDUCATIONAL_ARTICLES } from '@/lib/data/verified-helplines';

export default function ArticleDetailPage({ params }: { params: { slug: string } }) {
  const article = EDUCATIONAL_ARTICLES.find((a) => a.slug === params.slug);

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14 text-center space-y-4">
        <h1 className="text-2xl font-bold">Article Not Found</h1>
        <Link href="/resources" className="text-brand-600 hover:underline text-sm">
          ← Back to Educational Resources
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link href="/resources" className="text-sm text-brand-600 hover:underline">
        ← All Educational Resources
      </Link>
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-10 space-y-5 shadow-soft">
        <span className="text-xs font-semibold uppercase tracking-wider text-tealcare-600">
          {article.category.replace('_', ' ')} • {article.read_time_minutes} min read
        </span>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{article.title}</h1>
        <p className="text-base text-slate-600 dark:text-slate-300 font-medium">{article.summary}</p>
        <div className="border-t border-slate-100 dark:border-slate-800 pt-5 text-sm sm:text-base leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-200">
          {article.content}
        </div>
        {article.sources?.length > 0 && (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-4 space-y-1 text-xs">
            <p className="font-semibold">Reviewed References:</p>
            {article.sources.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline inline-flex items-center gap-1">
                {s.title} <ExternalLink className="w-3 h-3" />
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
