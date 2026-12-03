'use client';

import Link from 'next/link';

import type { AuthForms } from './useAuthForms';

export function SignupConsent({ form }: { form: AuthForms }) {
  return (
    <>
      <div className="space-y-2.5 pt-2 border-t border-line text-xs text-ink">
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={form.ageConfirmed}
            onChange={(e) => form.setAgeConfirmed(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-field-line text-blue-600 focus:ring-focus"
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
            className="mt-0.5 h-4 w-4 rounded border-field-line text-blue-600 focus:ring-blue-600"
          />
          <span>
            I agree to the{' '}
            <Link href="/safety" className="text-accent underline">
              Community Safety Guidelines
            </Link>{' '}
            and{' '}
            <Link href="/terms" className="text-accent underline">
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
            className="mt-0.5 h-4 w-4 rounded border-field-line text-blue-600 focus:ring-blue-600"
          />
          <span>Send occasional product updates (you can unsubscribe anytime).</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={form.submitting}
        className="ui-primary w-full"
      >
        {form.submitting ? 'Creating account…' : 'Create account & enter chat'}
      </button>
    </>
  );
}
