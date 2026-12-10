'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AppLanguage, TRANSLATIONS, TranslationBundle } from '@/lib/i18n/translations';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: 'patient' | 'doctor' | 'admin';
  preferredLanguage: AppLanguage;
  phone?: string | null;
  city?: string | null;
  state?: string | null;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppContextValue {
  user: AuthUser | null;
  supabaseConfigured: boolean;
  loadingUser: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: TranslationBundle;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  toasts: ToastItem[];
  pushToast: (type: ToastItem['type'], message: string) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [supabaseConfigured, setSupabaseConfigured] = useState(true);
  const [loadingUser, setLoadingUser] = useState(true);
  const [language, setLanguageState] = useState<AppLanguage>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((type: ToastItem['type'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 5000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      const data = await res.json();
      setSupabaseConfigured(data.configured !== false);
      setUser(data.user || null);
      if (data.user?.preferredLanguage) {
        setLanguageState(data.user.preferredLanguage);
      }
    } catch {
      setUser(null);
    } finally {
      setLoadingUser(false);
    }
  }, []);

  useEffect(() => {
    const savedTheme = localStorage.getItem('mc_theme') as 'light' | 'dark' | null;
    if (savedTheme === 'dark') {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    }
    const savedLang = localStorage.getItem('mc_lang') as AppLanguage | null;
    if (savedLang && ['en', 'kn', 'hi'].includes(savedLang)) {
      setLanguageState(savedLang);
    }
    refreshUser();
  }, [refreshUser]);

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
    localStorage.setItem('mc_lang', lang);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('mc_theme', next);
      if (next === 'dark') document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
      return next;
    });
  }, []);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    pushToast('info', 'You have been signed out.');
  }, [pushToast]);

  return (
    <AppContext.Provider
      value={{
        user,
        supabaseConfigured,
        loadingUser,
        refreshUser,
        logout,
        language,
        setLanguage,
        t: TRANSLATIONS[language],
        theme,
        toggleTheme,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
      {/* Accessible live toast stack */}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-sm shadow-lg border backdrop-blur-md ${
              toast.type === 'success'
                ? 'bg-tealcare-50/95 border-tealcare-300 text-tealcare-900 dark:bg-tealcare-900/90 dark:border-tealcare-700 dark:text-tealcare-50'
                : toast.type === 'error'
                ? 'bg-rose-50/95 border-rose-300 text-rose-900 dark:bg-rose-950/90 dark:border-rose-700 dark:text-rose-100'
                : 'bg-brand-50/95 border-brand-200 text-brand-900 dark:bg-slate-900/95 dark:border-slate-700 dark:text-slate-100'
            }`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-xs font-semibold opacity-70 hover:opacity-100"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
