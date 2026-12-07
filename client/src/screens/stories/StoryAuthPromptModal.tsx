'use client';

import Link from 'next/link';
import { LogIn, UserPlus, X } from 'lucide-react';

interface StoryAuthPromptModalProps {
  onClose: () => void;
}

export function StoryAuthPromptModal({ onClose }: StoryAuthPromptModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-auth-prompt-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 text-neutral-900 shadow-2xl dark:border-white/15 dark:bg-[#17151D] dark:text-neutral-100">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
              Community stories
            </p>
            <h2 id="story-auth-prompt-title" className="mt-2 font-display text-2xl font-bold">
              Please log in or sign up to use this
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login prompt"
            className="rounded-lg p-1 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
          Create an account or log in to share your own Helo story with the community.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            <LogIn className="h-4 w-4" />
            Log in
          </Link>
          <Link
            href="/login?tab=signup"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 transition-colors hover:bg-neutral-50 dark:border-white/15 dark:bg-white/5 dark:text-neutral-100 dark:hover:bg-white/10"
          >
            <UserPlus className="h-4 w-4" />
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
}
