'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  Globe,
  HeartHandshake,
  LogOut,
  Menu,
  Moon,
  PhoneCall,
  Shield,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { AppLanguage, LANGUAGE_LABELS } from '@/lib/i18n/translations';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, language, setLanguage, t, theme, toggleTheme } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'doctor'
      ? '/dashboard/doctor'
      : '/dashboard/patient';

  const links = [
    { href: '/', label: t.nav.home },
    { href: '/ai-wellness', label: t.nav.aiCenter },
    { href: '/doctors', label: t.nav.doctors },
    { href: '/hospitals', label: t.nav.hospitals },
    { href: '/helplines', label: t.nav.helplines },
    { href: '/wellness/mood', label: t.nav.wellness },
    { href: '/awareness', label: t.nav.awareness },
    { href: '/community', label: t.nav.community },
  ];

  async function handleLogout() {
    await logout();
    router.push('/');
    setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
      {/* Top 24/7 Helpline quick bar */}
      <div className="bg-gradient-to-r from-brand-700 via-tealcare-700 to-lavender-700 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium truncate">{t.emergencyBanner.subtitle}</span>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="tel:14416"
              className="inline-flex items-center gap-1 rounded-full bg-white/15 hover:bg-white/25 px-2.5 py-0.5 font-semibold transition"
            >
              <PhoneCall className="w-3 h-3" /> 14416
            </a>
            <Link
              href="/emergency"
              className="inline-flex items-center gap-1 rounded-full bg-rose-500 hover:bg-rose-600 px-2.5 py-0.5 font-semibold transition"
            >
              {t.nav.emergency}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="MindCare Home">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 via-tealcare-500 to-lavender-500 flex items-center justify-center text-white shadow-soft">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Mind<span className="text-tealcare-600 dark:text-tealcare-400">Care</span>
            </span>
            <p className="hidden xl:block text-[11px] text-slate-500 dark:text-slate-400">
              Mental Health & Helpline Directory
            </p>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
          {links.map((item) => {
            const active =
              item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <label className="sr-only" htmlFor="lang-select">
            Select language
          </label>
          <div className="hidden sm:flex items-center gap-1 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 bg-slate-50 dark:bg-slate-900">
            <Globe className="w-3.5 h-3.5 text-slate-500" />
            <select
              id="lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as AppLanguage)}
              className="bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none"
            >
              {(Object.keys(LANGUAGE_LABELS) as AppLanguage[]).map((code) => (
                <option key={code} value={code} className="dark:bg-slate-900">
                  {LANGUAGE_LABELS[code]}
                </option>
              ))}
            </select>
          </div>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="hidden md:flex items-center gap-2">
              <Link
                href="/notifications"
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
              </Link>
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-3 py-1.5 text-sm font-medium transition"
              >
                <User className="w-4 h-4" />
                {t.nav.dashboard}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link
                href="/auth/login"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {t.nav.login}
              </Link>
              <Link
                href="/auth/register"
                className="px-3.5 py-1.5 rounded-lg text-sm font-medium bg-tealcare-600 hover:bg-tealcare-700 text-white shadow-sm transition"
              >
                {t.nav.register}
              </Link>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-500">Language</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as AppLanguage)}
              className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-xs"
            >
              {(Object.keys(LANGUAGE_LABELS) as AppLanguage[]).map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_LABELS[code]}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/emergency"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-semibold text-rose-600 bg-rose-50 dark:bg-rose-950/40"
            >
              {t.nav.emergency}
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              About MindCare
            </Link>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center rounded-lg bg-brand-600 text-white px-3 py-2 text-sm font-medium"
                >
                  {t.nav.dashboard}
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm"
                >
                  Profile
                </Link>
                <Link
                  href="/settings/privacy"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm inline-flex items-center gap-1"
                >
                  <Shield className="w-3.5 h-3.5" /> Privacy
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-rose-200 text-rose-600 px-3 py-2 text-sm"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm font-medium"
                >
                  {t.nav.login}
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center rounded-lg bg-tealcare-600 text-white px-3 py-2 text-sm font-medium"
                >
                  {t.nav.register}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
