'use client';

import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import { THEME_STORAGE_KEY } from '../theme';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  theme: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const THEME_CHANGE = 'helo:theme-change';

function getTheme(): ThemeMode {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function getServerTheme(): ThemeMode {
  return 'light';
}

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  if (getTheme() === mode) return;

  root.setAttribute('data-theme-switching', '');
  root.classList.toggle('dark', mode === 'dark');
  window.dispatchEvent(new Event(THEME_CHANGE));
  requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute('data-theme-switching')));
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      applyTheme(event.newValue === 'dark' ? 'dark' : 'light');
    }
  }

  window.addEventListener(THEME_CHANGE, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(THEME_CHANGE, onChange);
    window.removeEventListener('storage', onStorage);
  };
}

function setTheme(mode: ThemeMode) {
  applyTheme(mode);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Keep the theme active for this page when storage is unavailable.
  }
}

function toggleTheme() {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
