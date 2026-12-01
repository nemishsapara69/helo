'use client';

import Link from 'next/link';

import type { AuthForms } from './useAuthForms';

export function SignupConsent({ form }: { form: AuthForms }) {
  return (
    <>
      <div className="space-y-2.5 pt-2 border-t border-neutral-200 dark:border-white/10 text-xs text-neutral-700 dark:text-neutral-300">
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={form.ageConfirmed}
            onChange={(e) => form.setAgeConfirmed(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-neutral-300 dark:border-white/20 text-blue-600 focus:ring-blue-600"
          />
          <span>
            I confirm that I am at least 18 years old (India DPDP Act &amp; adult safety verification).
          </span>
        </label>
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={form.termsAccepted}
            onChange={(e) => form.setTermsAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-neutral-300 dark:border-white/20 text-blue-600 focus:ring-blue-600"
          />
          <span>
            I agree to the{' '}
            <Link href="/safety" className="text-blue-700 dark:text-blue-400 underline">
              Community Safety Guidelines
            </Link>{' '}
            and{' '}
            <Link href="/terms" className="text-blue-700 dark:text-blue-400 underline">
              Terms of Service
            </Link>
            .
          </span>
        </label>
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={form.marketingConsent}
            onChange={(e) => form.setMarketingConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-neutral-300 dark:border-white/20 text-blue-600 focus:ring-blue-600"
          />
          <span>Send occasional product updates (you can unsubscribe anytime).</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={form.submitting}
        className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
      >
        {form.submitting ? 'Creating account…' : 'Create account & enter chat'}
      </button>
    </>
  );
}
