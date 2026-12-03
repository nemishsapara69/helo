'use client';

import type { AuthForms } from './useAuthForms';

export function LoginForm({ form }: { form: AuthForms }) {
  return (
    <form onSubmit={form.handleLogin} className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
          Welcome back
        </h1>
        <p className="mt-2 text-base leading-relaxed text-muted">
          Sign in to sync your interests, language, and trust score.
        </p>
      </div>

      <div>
        <label
          htmlFor="login-email"
          className="block text-sm font-medium text-ink mb-1"
        >
          Email address
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="username"
          required
          value={form.loginEmail}
          onChange={(e) => form.setLoginEmail(e.target.value)}
          className="ui-field w-full"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-x-2 mb-1">
          <label
            htmlFor="login-password"
            className="text-sm font-medium text-ink"
          >
            Password
          </label>
          <button
            type="button"
            onClick={() => {
              form.setTab('forgot');
              form.setError(null);
            }}
            className="text-sm font-medium text-accent hover:underline cursor-pointer"
          >
            Forgot password?
          </button>
        </div>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          required
          value={form.loginPassword}
          onChange={(e) => form.setLoginPassword(e.target.value)}
          className="ui-field w-full"
        />
      </div>

      <button
        type="submit"
        disabled={form.submitting}
        className="ui-primary w-full"
      >
        {form.submitting ? 'Signing in…' : 'Log in'}
      </button>
    </form>
  );
}
