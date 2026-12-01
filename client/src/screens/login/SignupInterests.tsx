'use client';

import { SIGNUP_INTERESTS } from '@shared/constants';
import type { AuthForms } from './useAuthForms';

export function SignupInterests({ form }: { form: AuthForms }) {
  return (
    <div>
      <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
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
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-neutral-200 dark:border-white/10 bg-white dark:bg-white/5 text-neutral-700 dark:text-neutral-300 hover:border-neutral-400 dark:hover:border-white/25'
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
