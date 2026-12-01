'use client';

import { motion } from 'motion/react';
import { Video } from 'lucide-react';
import { CONVERSATION_MODES } from '@shared/constants';
import { SearchingSignalGraphic } from '@/components/graphics/LiveMatchGraphic';
import type { CallMode } from './types';

interface IdleStageProps {
  mode: string;
  callMode: CallMode;
  onStart: () => void;
}

export function IdleStage({ mode, callMode, onStart }: IdleStageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-md text-center px-6 py-12"
    >
      <div className="mx-auto mb-4 w-12 h-12 rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-100 dark:bg-white/5 flex items-center justify-center text-blue-600 dark:text-blue-500">
        <Video className="w-6 h-6" />
      </div>
      <h1 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
        Ready when you are
      </h1>
      <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
        Mode:{' '}
        <span className="text-neutral-950 dark:text-white font-medium">
          {CONVERSATION_MODES.find((m) => m.id === mode)?.title}
        </span>{' '}
        · Format:{' '}
        <span className="text-neutral-950 dark:text-white font-medium capitalize">
          {callMode}
        </span>
      </p>
      <button
        type="button"
        onClick={onStart}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
      >
        <span>Start matching</span>
      </button>
    </motion.div>
  );
}

interface SearchingStageProps {
  countryFilter: string;
  mode: string;
  onCancel: () => void;
}

export function SearchingStage({ countryFilter, mode, onCancel }: SearchingStageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-md text-center px-6 py-12"
    >
      <SearchingSignalGraphic />
      <h2 className="font-display text-xl font-bold text-neutral-950 dark:text-white">
        Looking for a match…
      </h2>
      <p role="status" className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
        Searching {countryFilter === 'Anywhere' ? 'worldwide' : countryFilter} for{' '}
        {CONVERSATION_MODES.find((m) => m.id === mode)?.title}.
      </p>
      <button
        type="button"
        onClick={onCancel}
        className="mt-6 rounded-lg border border-neutral-300 dark:border-white/15 bg-neutral-100 dark:bg-white/5 px-4 py-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-white/10 cursor-pointer"
      >
        Cancel search
      </button>
    </motion.div>
  );
}

export function DisconnectedStage({ onStart }: { onStart: () => void }) {
  return (
    <div className="max-w-md text-center px-6 py-12">
      <h2 className="font-display text-xl font-bold text-neutral-950 dark:text-white">
        Session ended
      </h2>
      <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
        Rate your last conversation in the sidebar or start a new match anytime.
      </p>
      <button
        type="button"
        onClick={onStart}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
      >
        <span>Find next match</span>
      </button>
    </div>
  );
}
