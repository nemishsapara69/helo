'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';

interface CookieBannerProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

const CONSENT_KEY = 'helo_consent_saved';

export function CookieBanner({ forceOpen = false, onClose }: CookieBannerProps) {
  const [visible, setVisible] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (forceOpen) {
      setVisible(true);
      return;
    }
    // Don't show again if the user already saved preferences this browser
    if (localStorage.getItem(CONSENT_KEY)) return;
    const timer = setTimeout(() => {
      setVisible(true);
    }, 12000);
    return () => clearTimeout(timer);
  }, [forceOpen]);

  if (!visible) return null;

  const savePreferences = async (allowAnalytics: boolean) => {
    setSaving(true);
    try {
      await apiRequest('/api/consent-proxy', {
        method: 'POST',
        body: JSON.stringify({
          essential: true,
          analytics: allowAnalytics,
          translation_memory: allowAnalytics,
        }),
      });
    } catch {
      // Allow dismissal even if offline
    } finally {
      localStorage.setItem(CONSENT_KEY, String(allowAnalytics));
      setSaving(false);
      setVisible(false);
      onClose?.();
    }
  };

  return (
    <aside
      aria-label="Cookie and privacy preferences"
      className="fixed bottom-4 right-4 z-50 w-[calc(100%-2rem)] max-w-sm rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4 text-[var(--ink)] shadow-lg"
    >
      <p className="text-sm font-semibold">Privacy &amp; Cookie Notice</p>
      <p className="mt-1 text-xs leading-relaxed text-[color-mix(in_srgb,var(--ink)_78%,transparent)]">
        Helo uses essential session cookies for authentication and optional diagnostics to keep calls reliable.
      </p>

      <label className="mt-3 flex items-center gap-2 text-xs cursor-pointer">
        <input
          type="checkbox"
          checked={analytics}
          onChange={(e) => setAnalytics(e.target.checked)}
          className="size-4 shrink-0 accent-[var(--accent-on-white-bg)] focus-visible:outline-[var(--accent)]"
        />
        <span>Allow translation quality &amp; call diagnostics</span>
      </label>

      <div className="mt-3.5 flex items-center justify-end gap-2">
        <button
          type="button"
          disabled={saving}
          onClick={() => savePreferences(false)}
          className="rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--accent-soft)] focus-visible:outline-[var(--accent)] transition-colors cursor-pointer disabled:cursor-wait"
        >
          Essential only
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => savePreferences(analytics)}
          className="rounded-lg bg-[var(--accent-on-white-bg)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-on-white-hover)] focus-visible:outline-[var(--accent)] transition-colors cursor-pointer disabled:cursor-wait"
        >
          Save preferences
        </button>
      </div>
    </aside>
  );
}
