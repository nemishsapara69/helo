'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from './context/ThemeContext';

interface ThemeToggleProps {
  isDark?: boolean;
}

export function ThemeToggle({ isDark }: ThemeToggleProps) {
  const { isDark: contextIsDark, toggleTheme } = useTheme();
  const dark = isDark ?? contextIsDark;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
        dark
          ? 'border-white/15 bg-white/5 text-amber-400 hover:bg-white/10'
          : 'border-neutral-200 bg-neutral-100 text-blue-600 hover:bg-neutral-200'
      }`}
    >
      {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
}
