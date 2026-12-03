'use client';

import type { AuthForms } from './useAuthForms';

export function ForgotPasswordForm({ form }: { form: AuthForms }) {
  return (
    <form onSubmit={form.handleForgot} className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
          Reset password
        </h1>
        <p className="mt-2 text-base leading-relaxed text-muted">
          Enter the email linked to your Helo account to receive reset instructions.
        </p>
      </div>
      <div>
        <label
          htmlFor="forgot-email"
          className="block text-sm font-medium text-ink mb-1"
        >
          Email address
        </label>
        <input
          id="forgot-email"
          type="email"
          required
          value={form.forgotEmail}
          onChange={(e) => form.setForgotEmail(e.target.value)}
          className="ui-field w-full"
          placeholder="you@example.com"
        />
      </div>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={form.submitting}
          className="ui-primary flex-1"
        >
          {form.submitting ? 'Sending…' : 'Send reset email'}
        </button>
        <button
          type="button"
          onClick={() => form.setTab('login')}
          className="rounded-lg border border-field-line px-4 py-2.5 text-sm font-medium text-ink hover:bg-hover cursor-pointer"
        >
          Back
        </button>
      </div>
    </form>
  );
}
