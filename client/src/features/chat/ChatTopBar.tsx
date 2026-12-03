'use client';

import { Languages, SlidersHorizontal } from 'lucide-react';
import { CONVERSATION_MODES, COUNTRIES, LANGUAGES } from '@shared/constants';
import type { ChatPreferences } from './useChatPreferences';
import { InterestsDrawer } from './InterestsDrawer';

const filterClass = 'h-9 min-w-0 max-w-full rounded-lg border border-field-line bg-field px-2 text-sm text-ink [field-sizing:content]';
const optionClass = 'inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer';

interface ChatTopBarProps {
  prefs: ChatPreferences;
  onlineStats: { online: number; searching: number; inCalls: number };
  onSelectMode: (mode: string) => void;
}

export function ChatTopBar({
  prefs,
  onlineStats,
  onSelectMode,
}: ChatTopBarProps) {
  return (
    <div className="border-b border-line bg-panel transition-colors">
      <div className="mx-auto max-w-[1440px] px-4 py-3 sm:px-6">
        {/* Row 1: 5 Conversation Mode Tabs + Live Stats */}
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
                      ? 'bg-action text-on-action'
                      : 'bg-subtle text-ink hover:bg-hover hover:text-ink'
                  }`}
                >
                  {m.shortLabel}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-muted font-mono tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
              {onlineStats.online} online
            </span>
            <span aria-hidden="true">·</span>
            <span>{onlineStats.searching} waiting</span>
          </div>
        </div>

        {/* Row 2: Match Filters */}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-3 text-sm">
          <label className="flex min-w-0 max-w-full items-center gap-1.5">
            <span className="text-muted">Match:</span>
            <select
              aria-label="Gender filter"
              value={prefs.genderFilter}
              onChange={(e) =>
                prefs.setGenderFilter(e.target.value as 'everyone' | 'male' | 'female')
              }
              className={filterClass + ' w-28 supports-[field-sizing:content]:w-auto'}
            >
              <option value="everyone">Everyone</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </label>

          <label className="flex min-w-0 max-w-full items-center gap-1.5">
            <span className="text-muted">Region:</span>
            <select
              aria-label="Country filter"
              value={prefs.countryFilter}
              onChange={(e) => prefs.setCountryFilter(e.target.value)}
              className={filterClass + ' w-44 supports-[field-sizing:content]:w-auto'}
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="flex min-w-0 max-w-full items-center gap-1.5">
            <span className="text-muted">Language:</span>
            <select
              aria-label="Your language"
              value={prefs.language}
              onChange={(e) => prefs.setLanguage(e.target.value)}
              className={filterClass + ' w-40 supports-[field-sizing:content]:w-auto'}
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
            onClick={() => prefs.setShowInterestsDrawer(true)}
            aria-haspopup="dialog"
            aria-expanded={prefs.showInterestsDrawer}
            className={optionClass + ' border-field-line bg-field text-ink hover:bg-hover'}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-accent" />
            <span>Interests ({prefs.interests.length}/5)</span>
          </button>

          <button
            type="button"
            onClick={() => prefs.setAutoTranslate((v) => !v)}
            aria-pressed={prefs.autoTranslate}
            className={`${optionClass} ${
              prefs.autoTranslate
                ? 'border-accent bg-accent-soft text-accent'
                : 'border-field-line bg-field text-muted hover:bg-hover'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>Translate: {prefs.autoTranslate ? 'On' : 'Off'}</span>
          </button>
        </div>

      </div>
      {prefs.showInterestsDrawer && (
        <InterestsDrawer
          interests={prefs.interests}
          onToggle={prefs.toggleInterest}
          onClose={() => prefs.setShowInterestsDrawer(false)}
        />
      )}
    </div>
  );
}
