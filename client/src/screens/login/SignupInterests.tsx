'use client';

import { SIGNUP_INTERESTS } from '@shared/constants';
import type { AuthForms } from './useAuthForms';

export function SignupInterests({ form }: { form: AuthForms }) {
  return (
    <div>
      <p className="text-sm font-medium text-ink mb-2">
        Select up to 5 interests ({form.interests.length}/5)
      </p>
      <div className="flex flex-wrap gap-1.5">
        {SIGNUP_INTERESTS.map((item) => {
          const selected = form.interests.includes(item);
          return (
            <button
              key={item}
              type="button"
              onClick={() => form.toggleInterest(item)}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                selected
                  ? 'border-blue-600 bg-action text-on-action'
                  : 'border-line bg-panel text-ink hover:border-accent'
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}
