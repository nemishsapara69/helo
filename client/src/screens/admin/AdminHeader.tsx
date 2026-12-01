'use client';

import Link from 'next/link';

import { RefreshCw } from 'lucide-react';
import { LogoMark, LogoWordmark } from '@/components/ui/Logo';

interface AdminHeaderProps {
  loadingData: boolean;
  onRefresh: () => void;
  onLock: () => void;
}

export function AdminHeader({ loadingData, onRefresh, onLock }: AdminHeaderProps) {
  return (
    <header className="border-b border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-neutral-950 dark:text-white">
            <LogoMark className="w-6 h-6" />
            <LogoWordmark className="h-5 w-auto dark:brightness-0 dark:invert" />
          </Link>
          <span className="text-neutral-300 dark:text-white/20">/</span>
          <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Safety &amp; Moderation
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loadingData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-white/15 px-3 py-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-white/5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={onLock}
            className="rounded-lg bg-neutral-900 dark:bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:hover:bg-blue-700 cursor-pointer"
          >
            Lock console
          </button>
        </div>
      </div>
    </header>
  );
}
