'use client';

import Link from 'next/link';

import { PersonAvatar } from '@/components/ui/Avatar';
import { COUNTRIES } from '@shared/constants';
import type { SettingsForm } from './useSettingsForm';

export function SettingsProfileSection({ form }: { form: SettingsForm }) {
  const { user } = form;
  if (!user) return null;

  return (
    <section className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-neutral-950 dark:text-white">Profile</h2>
        <Link
          href={`/${user.slug}`}
          className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
        >
          View public profile (/{user.slug})
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <PersonAvatar name={form.displayName || user.display_name} src={form.avatar} size="lg" />
        <div>
          <label
            htmlFor="settings-avatar"
            className="inline-block rounded-lg border border-neutral-300 dark:border-white/15 px-3 py-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-white/5 cursor-pointer"
          >
            Change avatar
          </label>
          <input
            id="settings-avatar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={form.handleAvatarUpload}
            className="hidden"
          />
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            JPEG, PNG or WebP, automatically reduced to 200 KB
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="s-name"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
          >
            Display name
          </label>
          <input
            id="s-name"
            type="text"
            required
            value={form.displayName}
            onChange={(e) => form.setDisplayName(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3.5 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="s-age"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
          >
            Age{' '}
            <span className="text-xs font-normal text-neutral-500 dark:text-neutral-400">
              (set by date of birth at signup)
            </span>
          </label>
          <input
            id="s-age"
            type="number"
            readOnly
            value={form.age}
            className="w-full rounded-lg border border-neutral-200 dark:border-white/10 bg-neutral-100 dark:bg-white/5 px-3.5 py-2 text-sm text-neutral-500 dark:text-neutral-400 tabular-nums cursor-not-allowed"
          />
        </div>
        <div>
          <label
            htmlFor="s-country"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
          >
            Country
          </label>
          <select
            id="s-country"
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
            htmlFor="s-gender"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
          >
            Gender
          </label>
          <select
            id="s-gender"
            value={form.gender}
            onChange={(e) => form.setGender(e.target.value as 'male' | 'female' | 'non-binary')}
            className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="non-binary">Non-binary</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="s-bio"
          className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
        >
          Short bio
        </label>
        <textarea
          id="s-bio"
          rows={2}
          maxLength={280}
          value={form.bio}
          onChange={(e) => form.setBio(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3.5 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
          placeholder="Tell future conversation partners what you enjoy talking about…"
        />
      </div>
    </section>
  );
}
