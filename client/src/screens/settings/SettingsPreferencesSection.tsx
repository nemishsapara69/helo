'use client';

import { CONVERSATION_MODES, INTERESTS, LANGUAGES } from '@shared/constants';
import type { SettingsForm } from './useSettingsForm';

export function SettingsPreferencesSection({ form }: { form: SettingsForm }) {
  return (
    <section className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] p-6 space-y-5">
      <h2 className="font-display text-lg font-bold text-neutral-950 dark:text-white">
        Matching &amp; Language
      </h2>

      <div>
        <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
          Interests ({form.interests.length}/5)
        </p>
        <div className="flex flex-wrap gap-1.5">
          {INTERESTS.map((item) => {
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="s-lang"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
          >
            Preferred language
          </label>
          <select
            id="s-lang"
            value={form.language}
            onChange={(e) => form.setLanguage(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name} ({l.nativeName})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="s-mode"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1"
          >
            Default conversation mode
          </label>
          <select
            id="s-mode"
            value={form.defaultMode}
            onChange={(e) => form.setDefaultMode(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
          >
            {CONVERSATION_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2.5 pt-2 border-t border-neutral-100 dark:border-white/10 text-sm text-neutral-700 dark:text-neutral-300">
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={form.autoTranslate}
            onChange={(e) => form.setAutoTranslate(e.target.checked)}
            className="h-4 w-4 rounded border-neutral-300 dark:border-white/20 text-blue-600 focus:ring-blue-600"
          />
          <span>Auto-translate incoming messages into my preferred language</span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={form.emailNotif}
            onChange={(e) => form.setEmailNotif(e.target.checked)}
            className="h-4 w-4 rounded border-neutral-300 dark:border-white/20 text-blue-600 focus:ring-blue-600"
          />
          <span>Email notifications for friend requests &amp; community highlights</span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={form.pushNotif}
            onChange={(e) => form.setPushNotif(e.target.checked)}
            className="h-4 w-4 rounded border-neutral-300 dark:border-white/20 text-blue-600 focus:ring-blue-600"
          />
          <span>Browser notifications when a match connects</span>
        </label>
      </div>
    </section>
  );
}
