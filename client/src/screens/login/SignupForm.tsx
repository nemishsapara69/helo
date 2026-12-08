'use client';

import { PersonAvatar } from '@/components/ui/Avatar';
import { COUNTRIES, PREFERRED_SIGNUP_LANGUAGES } from '@shared/constants';
import type { AuthForms } from './useAuthForms';

export function SignupForm({ form }: { form: AuthForms }) {
  return (
    <>
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
          Join Helo
        </h1>
        <p className="mt-2 text-base leading-relaxed text-muted">
          Adults 18+ only. Date of birth is verified under DPDP Act guidelines without ID uploads.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <PersonAvatar name={form.displayName || 'New User'} src={form.avatarData} size="lg" />
        <div>
          <label
            htmlFor="avatar-upload"
            className="inline-block rounded-lg border border-field-line px-3 py-1.5 text-xs font-semibold text-ink hover:bg-hover cursor-pointer"
          >
            Upload avatar (optional)
          </label>
          <input
            id="avatar-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={form.handleAvatarUpload}
            className="hidden"
          />
          <p className="mt-1 text-xs text-muted">
            JPEG, PNG or WebP, automatically reduced to 200 KB
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="signup-name"
            className="block text-sm font-medium text-ink mb-1"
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
            className="ui-field w-full"
            placeholder="Maya Lin"
          />
        </div>
        <div>
          <label
            htmlFor="signup-dob"
            className="block text-sm font-medium text-ink mb-1"
          >
            Date of birth (18+)
          </label>
          <input
            id="signup-dob"
            type="date"
            required
            value={form.dob}
            onChange={(e) => form.setDob(e.target.value)}
            className="ui-field w-full"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="signup-country"
          className="block text-sm font-medium text-ink mb-1"
        >
          Country
        </label>
        <select
          id="signup-country"
          value={form.country}
          onChange={(e) => form.setCountry(e.target.value)}
          className="ui-field w-full"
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
          className="block text-sm font-medium text-ink mb-1"
        >
          Email address
        </label>
        <input
          id="signup-email"
          type="email"
          required
          value={form.signupEmail}
          onChange={(e) => form.setSignupEmail(e.target.value)}
          className="ui-field w-full"
          placeholder="maya@example.com"
        />
      </div>

      <div>
        <label
          htmlFor="signup-password"
          className="block text-sm font-medium text-ink mb-1"
        >
          Password (8+ characters)
        </label>
        <input
          id="signup-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={form.signupPassword}
          onChange={(e) => form.setSignupPassword(e.target.value)}
          className="ui-field w-full"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-ink mb-1">
            Gender
          </label>
          <div className="flex rounded-lg border border-field-line p-0.5 bg-canvas">
            {(['male', 'female', 'non-binary'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => form.setGender(g)}
                className={`flex-1 rounded-md py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                  form.gender === g
                    ? 'bg-panel text-ink shadow-sm'
                    : 'text-muted'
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
            className="block text-sm font-medium text-ink mb-1"
          >
            Preferred language
          </label>
          <select
            id="signup-lang"
            value={form.language}
            onChange={(e) => form.setLanguage(e.target.value)}
            className="ui-field w-full"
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
