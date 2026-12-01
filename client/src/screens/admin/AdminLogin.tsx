'use client';

import Link from 'next/link';

import { Shield } from 'lucide-react';
import { LogoMark, LogoWordmark } from '@/components/ui/Logo';

interface AdminLoginProps {
  configured: boolean;
  passcode: string;
  onPasscodeChange: (value: string) => void;
  authError: string | null;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function AdminLogin({
  configured,
  passcode,
  onPasscodeChange,
  authError,
  submitting,
  onSubmit,
}: AdminLoginProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-neutral-50 dark:bg-[#0E0A1C] px-4 py-12 transition-colors">
      <div className="w-full max-w-md rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] p-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-neutral-950 dark:text-white">
            <LogoMark className="w-7 h-7" />
            <LogoWordmark className="h-5 w-auto dark:brightness-0 dark:invert" />
            <span>Safety</span>
          </Link>
          <Shield className="w-5 h-5 text-blue-700 dark:text-blue-400" />
        </div>

        <h1 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
          {configured ? 'Moderation Console Sign In' : 'Claim Admin Access'}
        </h1>
        <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-300">
          {configured
            ? 'Enter the server-configured admin passcode to review active reports and accounts.'
            : 'No admin passcode is configured yet. Choose an admin passcode (6+ characters) to lock this moderation console.'}
        </p>

        {authError && (
          <div className="mt-4 rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/15 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300">
            {authError}
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="admin-passcode"
              className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
            >
              {configured ? 'Admin passcode' : 'New admin passcode'}
            </label>
            <input
              id="admin-passcode"
              type="password"
              required
              minLength={configured ? 1 : 6}
              value={passcode}
              onChange={(e) => onPasscodeChange(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
              placeholder="Enter passcode"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting
              ? 'Verifying…'
              : configured
                ? 'Unlock console'
                : 'Set passcode & unlock'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-white/10 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
          >
            Return to Helo home
          </Link>
        </div>
      </div>
    </div>
  );
}
