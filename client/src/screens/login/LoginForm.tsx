'use client';

import type { FormEvent } from 'react';
import type { AuthForms } from './useAuthForms';

export function LoginForm({ form }: { form: AuthForms }) {
  return (
    <form onSubmit={form.handleLogin} className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
          Sign in to sync your interests, language, and trust score.
        </p>
      </div>

      <div>
        <label
          htmlFor="login-email"
          className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
        >
          Email address
        </label>
        <input
          id="login-email"
          type="email"
          required
          value={form.loginEmail}
          onChange={(e) => form.setLoginEmail(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-blue-600 focus:outline-none"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label
            htmlFor="login-password"
            className="text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Password
          </label>
          <button
            type="button"
            onClick={() => {
              form.setTab('forgot');
              form.setError(null);
            }}
            className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Forgot password?
          </button>
        </div>
        <input
          id="login-password"
          type="password"
          required
          value={form.loginPassword}
          onChange={(e) => form.setLoginPassword(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={form.submitting}
        className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
      >
        {form.submitting ? 'Signing in…' : 'Log in'}
      </button>
    </form>
  );
}
