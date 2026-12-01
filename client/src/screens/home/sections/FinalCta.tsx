'use client';

import { Video } from 'lucide-react';

export function FinalCta({ onStart }: { onStart: () => void }) {
  return (
    <section className="bg-neutral-950 dark:bg-[#17151D] border-t border-neutral-800 dark:border-white/10 text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Ready to say hello?
          </h2>
          <p className="mt-2 text-base text-neutral-300 max-w-xl">
            Jump into a live 1-on-1 video, audio, or translated text chat in seconds—no downloads required.
          </p>
        </div>
        <button
          type="button"
          onClick={onStart}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3.5 text-base font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Video className="w-4 h-4" />
          <span>Start for free</span>
        </button>
      </div>
    </section>
  );
}
