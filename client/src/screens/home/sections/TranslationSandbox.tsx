'use client';

import { ArrowRight, Globe2, Languages } from 'lucide-react';
import { INTERESTS, LANGUAGES } from '@shared/constants';

interface TranslationSandboxProps {
  demoText: string;
  onDemoText: (value: string) => void;
  targetLang: string;
  onTargetLang: (value: string) => void;
  translation: string | null;
  translating: boolean;
  error: string | null;
  onSubmit: (e: React.FormEvent) => void;
  selectedInterests: string[];
  onToggleInterest: (interest: string) => void;
  onMatch: () => void;
}

export function TranslationSandbox({
  demoText,
  onDemoText,
  targetLang,
  onTargetLang,
  translation,
  translating,
  error,
  onSubmit,
  selectedInterests,
  onToggleInterest,
  onMatch,
}: TranslationSandboxProps) {
  return (
    <section aria-labelledby="interest-translation-heading" className="border-b border-neutral-200 dark:border-white/10 bg-neutral-50/70 dark:bg-[#17151D]/50">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
        <h2 id="interest-translation-heading" className="mb-6 font-display text-2xl font-bold tracking-tight text-[var(--ink)] sm:mb-8 sm:text-3xl">
          Match by interest, chat in your language
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] p-6">
            <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 text-sm font-semibold mb-2">
              <Languages className="w-4 h-4" />
              <span>Real-time message translation</span>
            </div>
            <h3 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
              28+ languages, zero friction
            </h3>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
              Toggle auto-translation inside any chat session to read incoming messages in your
              preferred language while preserving the original text alongside it.
            </p>

            <form onSubmit={onSubmit} className="mt-5 space-y-3">
              <div>
                <label
                  htmlFor="demo-msg"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
                >
                  Try a message
                </label>
                <input
                  id="demo-msg"
                  type="text"
                  value={demoText}
                  onChange={(e) => onDemoText(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  aria-label="Target translation language"
                  value={targetLang}
                  onChange={(e) => onTargetLang(e.target.value)}
                  className="rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name} ({lang.nativeName})
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={translating}
                  className="rounded-lg bg-neutral-900 dark:bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800 dark:hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {translating ? 'Translating…' : 'Translate preview'}
                </button>
              </div>
            </form>

            {translation && (
              <div className="mt-4 rounded-lg border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0E0A1C] p-3.5">
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Translated output</p>
                <p className="mt-1 text-sm font-medium text-neutral-900 dark:text-neutral-100">
                  {translation}
                </p>
              </div>
            )}
            {error && (
              <p className="mt-3 text-xs text-red-600 dark:text-red-400" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="lg:col-span-5 rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 text-sm font-semibold mb-2">
                <Globe2 className="w-4 h-4" />
                <span>Interest matching</span>
              </div>
              <h3 className="font-display text-xl font-bold text-neutral-950 dark:text-white">
                Pick up to 5 topics
              </h3>
              <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-300">
                Selected ({selectedInterests.length}/5):{' '}
                <span className="font-medium text-neutral-900 dark:text-white">
                  {selectedInterests.join(' · ') || 'None'}
                </span>
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {INTERESTS.slice(0, 18).map((interest) => {
                  const active = selectedInterests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => onToggleInterest(interest)}
                      className={`hover-zoom rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-neutral-200 dark:border-white/10 bg-white dark:bg-white/5 text-neutral-700 dark:text-neutral-300 hover:border-neutral-400 dark:hover:border-white/25'
                      }`}
                    >
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-neutral-200 dark:border-white/10">
              <button
                type="button"
                onClick={onMatch}
                className="hover-zoom origin-left inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 cursor-pointer"
              >
                <span>Match with these interests</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
