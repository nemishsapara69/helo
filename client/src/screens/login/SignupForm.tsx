'use client';

import { PersonAvatar } from '@/components/ui/Avatar';
import { COUNTRIES, PREFERRED_SIGNUP_LANGUAGES } from '@shared/constants';
import type { AuthForms } from './useAuthForms';

export function SignupForm({ form }: { form: AuthForms }) {
  return (
    <>
      <div>
        <h1 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
          Join Helo
        </h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
          Adults 18+ only. Date of birth is verified under DPDP Act guidelines without ID uploads.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <PersonAvatar name={form.displayName || 'New User'} src={form.avatarData} size="lg" />
        <div>
          <label
            htmlFor="avatar-upload"
            className="inline-block rounded-lg border border-neutral-300 dark:border-white/15 px-3 py-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-white/5 cursor-pointer"
          >
            Upload avatar (optional)
          </label>
          <input
            id="avatar-upload"
            type="file"
            accept="image/*"
            onChange={form.handleAvatarUpload}
            className="hidden"
          />
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            PNG or JPG up to 200 KB
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="signup-name"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
          >
            Display name
          </label>
          <input
            id="signup-name"
            type="text"
            required
            minLength={2}
            maxLength={40}
            value={form.displayName}
            onChange={(e) => form.setDisplayName(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3.5 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
            placeholder="Maya Lin"
          />
        </div>
        <div>
          <label
            htmlFor="signup-dob"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
          >
            Date of birth (18+)
          </label>
          <input
            id="signup-dob"
            type="date"
            required
            value={form.dob}
            onChange={(e) => form.setDob(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3.5 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="signup-country"
          className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
        >
          Country
        </label>
        <select
          id="signup-country"
          value={form.country}
          onChange={(e) => form.setCountry(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
        >
          {COUNTRIES.filter((c) => c !== 'Anywhere').map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="signup-email"
          className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
        >
          Email address
        </label>
        <input
          id="signup-email"
          type="email"
          required
          value={form.signupEmail}
          onChange={(e) => form.setSignupEmail(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3.5 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
          placeholder="maya@example.com"
        />
      </div>

      <div>
        <label
          htmlFor="signup-password"
          className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
        >
          Password (8+ characters)
        </label>
        <input
          id="signup-password"
          type="password"
          required
          minLength={8}
          value={form.signupPassword}
          onChange={(e) => form.setSignupPassword(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3.5 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Gender
          </label>
          <div className="flex rounded-lg border border-neutral-300 dark:border-white/15 p-0.5 bg-neutral-50 dark:bg-[#0E0A1C]">
            {(['male', 'female', 'non-binary'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => form.setGender(g)}
                className={`flex-1 rounded-md py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                  form.gender === g
                    ? 'bg-white dark:bg-white/15 text-neutral-950 dark:text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-lang"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
          >
            Preferred language
          </label>
          <select
            id="signup-lang"
            value={form.language}
            onChange={(e) => form.setLanguage(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
          >
            {PREFERRED_SIGNUP_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name} ({l.nativeName})
              </option>
            ))}
          </select>
        </div>
      </div>
    </>
  );
}
