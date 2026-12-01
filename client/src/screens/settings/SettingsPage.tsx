'use client';

import Link from 'next/link';

import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { useSettingsForm } from './useSettingsForm';
import { SettingsProfileSection } from './SettingsProfileSection';
import { SettingsPreferencesSection } from './SettingsPreferencesSection';
import { SettingsDataSection } from './SettingsDataSection';

export function SettingsPage() {
  const form = useSettingsForm();
  const { user, loading } = form;

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 dark:bg-[#0E0A1C] text-neutral-900 dark:text-neutral-100 transition-colors">
      <Header />

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 sm:px-6 py-12">
        {loading ? (
          <div className="h-64 rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] animate-pulse" />
        ) : !user ? (
          <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] p-8 text-center">
            <h1 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
              Sign in to manage your settings
            </h1>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
              Your profile, saved interests, trust score, and data export controls appear here once signed in.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Log in or create account
            </Link>
          </div>
        ) : (
          <form onSubmit={form.handleSave} className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
                  Account Settings
                </h1>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
                  Manage your profile, matching preferences, translation defaults, and privacy.
                </p>
              </div>
              <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] px-4 py-2.5 text-right">
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Community trust score</p>
                <p className="font-mono text-xl font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                  {user.trust_score}%
                </p>
              </div>
            </div>

            {form.status && (
              <div className="rounded-lg border border-blue-200 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-500/15 px-4 py-3 text-sm text-blue-800 dark:text-blue-200">
                {form.status}
              </div>
            )}
            {form.error && (
              <div className="rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/15 px-4 py-3 text-sm text-red-700 dark:text-red-300">
                {form.error}
              </div>
            )}

            <SettingsProfileSection form={form} />
            <SettingsPreferencesSection form={form} />

            <div className="flex items-center justify-end">
              <button
                type="submit"
                disabled={form.saving}
                className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {form.saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>

            <SettingsDataSection form={form} />
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}
