'use client';

import type { AuthForms } from './useAuthForms';

export function ForgotPasswordForm({ form }: { form: AuthForms }) {
  return (
    <form onSubmit={form.handleForgot} className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
          Reset password
        </h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
          Enter the email linked to your Helo account to receive reset instructions.
        </p>
      </div>
      <div>
        <label
          htmlFor="forgot-email"
          className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
        >
          Email address
        </label>
        <input
          id="forgot-email"
          type="email"
          required
          value={form.forgotEmail}
          onChange={(e) => form.setForgotEmail(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
          placeholder="you@example.com"
        />
      </div>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={form.submitting}
          className="flex-1 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
        >
          {form.submitting ? 'Sending…' : 'Send reset email'}
        </button>
        <button
          type="button"
          onClick={() => form.setTab('login')}
          className="rounded-lg border border-neutral-300 dark:border-white/15 px-4 py-2.5 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-white/5 cursor-pointer"
        >
          Back
        </button>
      </div>
    </form>
  );
}
