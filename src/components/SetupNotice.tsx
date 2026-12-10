'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';

export function SetupNotice({
  title,
  message,
  missingEnv,
}: {
  title?: string;
  message: string;
  missingEnv?: string[];
}) {
  return (
    <div className="rounded-2xl border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/30 p-4 text-amber-950 dark:text-amber-100">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1 text-sm">
          <p className="font-semibold">{title || 'Service Configuration Required'}</p>
          <p className="text-amber-900 dark:text-amber-200">{message}</p>
          {missingEnv && missingEnv.length > 0 && (
            <p className="text-xs font-mono bg-amber-100/80 dark:bg-amber-900/50 rounded-md px-2.5 py-1.5 inline-block mt-1">
              Missing in .env.local: {missingEnv.join(', ')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
