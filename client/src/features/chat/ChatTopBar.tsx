'use client';

import { Languages, Moon, SlidersHorizontal, Sun } from 'lucide-react';
import { CONVERSATION_MODES, COUNTRIES, LANGUAGES } from '@shared/constants';
import type { ChatPreferences } from './useChatPreferences';
import { InterestsDrawer } from './InterestsDrawer';

interface ChatTopBarProps {
  prefs: ChatPreferences;
  onlineStats: { online: number; searching: number; inCalls: number };
  isDark: boolean;
  toggleTheme: () => void;
  onSelectMode: (mode: string) => void;
}

export function ChatTopBar({
  prefs,
  onlineStats,
  isDark,
  toggleTheme,
  onSelectMode,
}: ChatTopBarProps) {
  return (
    <div className="sticky top-[57px] z-30 border-b border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] transition-colors">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-3 space-y-3">
        {/* Row 1: 5 Conversation Mode Tabs + Live Stats + Light/Dark Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Conversation mode" className="flex flex-wrap items-center gap-1.5">
            {CONVERSATION_MODES.map((m) => {
              const active = prefs.mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectMode(m.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'bg-neutral-100 dark:bg-white/5 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-white/10 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  {m.shortLabel}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-neutral-600 dark:text-neutral-400 font-mono tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500" aria-hidden="true" />
              {onlineStats.online} online
            </span>
            <span aria-hidden="true">·</span>
            <span>{onlineStats.searching} waiting</span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-white/15 bg-neutral-100 dark:bg-white/5 px-3 py-1.5 font-sans text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-blue-600" />
              )}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        {/* Row 2: Match Filters */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <label className="flex items-center gap-1.5 text-neutral-700 dark:text-neutral-300">
            <span className="text-neutral-500 dark:text-neutral-400">Match:</span>
            <select
              aria-label="Gender filter"
              value={prefs.genderFilter}
              onChange={(e) =>
                prefs.setGenderFilter(e.target.value as 'everyone' | 'male' | 'female')
              }
              className="rounded-md border border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-[#0E0A1C] px-2.5 py-1.5 text-xs text-neutral-900 dark:text-neutral-100 focus:border-blue-600 focus:outline-none"
            >
              <option value="everyone">Everyone</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </label>

          <label className="flex items-center gap-1.5 text-neutral-700 dark:text-neutral-300">
            <span className="text-neutral-500 dark:text-neutral-400">Region:</span>
            <select
              aria-label="Country filter"
              value={prefs.countryFilter}
              onChange={(e) => prefs.setCountryFilter(e.target.value)}
              className="rounded-md border border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-[#0E0A1C] px-2.5 py-1.5 text-xs text-neutral-900 dark:text-neutral-100 focus:border-blue-600 focus:outline-none"
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center rounded-md border border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-[#0E0A1C] p-0.5">
            {(['video', 'audio', 'text'] as const).map((cm) => (
              <button
                key={cm}
                type="button"
                onClick={() => prefs.setCallMode(cm)}
                className={`rounded px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                  prefs.callMode === cm
                    ? 'bg-white dark:bg-white/15 text-neutral-950 dark:text-white shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                {cm}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-1.5 text-neutral-700 dark:text-neutral-300">
            <span className="text-neutral-500 dark:text-neutral-400">Language:</span>
            <select
              aria-label="Your language"
              value={prefs.language}
              onChange={(e) => prefs.setLanguage(e.target.value)}
              className="rounded-md border border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-[#0E0A1C] px-2.5 py-1.5 text-xs text-neutral-900 dark:text-neutral-100 focus:border-blue-600 focus:outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => prefs.setShowInterestsDrawer((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-[#0E0A1C] px-2.5 py-1.5 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:border-neutral-400 dark:hover:border-white/30 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600 dark:text-blue-500" />
            <span>Interests ({prefs.interests.length}/5)</span>
          </button>

          <button
            type="button"
            onClick={() => prefs.setAutoTranslate((v) => !v)}
            aria-pressed={prefs.autoTranslate}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              prefs.autoTranslate
                ? 'border-blue-600/50 bg-blue-600/10 dark:bg-blue-600/20 text-blue-700 dark:text-blue-300'
                : 'border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-[#0E0A1C] text-neutral-600 dark:text-neutral-400'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>Translate: {prefs.autoTranslate ? 'On' : 'Off'}</span>
          </button>
        </div>

        {/* Expandable Interests Picker */}
        {prefs.showInterestsDrawer && (
          <InterestsDrawer
            interests={prefs.interests}
            onToggle={prefs.toggleInterest}
            onClose={() => prefs.setShowInterestsDrawer(false)}
          />
        )}
      </div>
    </div>
  );
}
