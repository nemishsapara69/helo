'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  theme: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [preference, setPreference] = useState<ThemeMode | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('helo_theme_pref');
      if (saved === 'light' || saved === 'dark') setPreference(saved);
    } catch {
      // Storage can be unavailable in private contexts.
    }
  }, []);

  // /chat defaults to dark studio mode unless user explicitly selects light
  const effectiveTheme: ThemeMode =
    preference ?? (pathname === '/chat' ? 'dark' : 'light');

  useEffect(() => {
    const root = document.documentElement;
    if (effectiveTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [effectiveTheme]);

  const setTheme = useCallback((mode: ThemeMode) => {
    setPreference(mode);
    try {
      window.localStorage.setItem('helo_theme_pref', mode);
    } catch {
      // ignore storage failure
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(effectiveTheme === 'dark' ? 'light' : 'dark');
  }, [effectiveTheme, setTheme]);

  return (
    <ThemeContext.Provider
      value={{ theme: effectiveTheme, isDark: effectiveTheme === 'dark', toggleTheme, setTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
