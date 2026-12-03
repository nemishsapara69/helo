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
      <div className="mx-auto mb-4 w-12 h-12 rounded-xl border border-line bg-subtle flex items-center justify-center text-accent">
        <Video className="w-6 h-6" />
      </div>
      <h1 className="font-display text-2xl font-bold text-ink">
        Ready when you are
      </h1>
      <p className="mt-2 text-sm text-muted leading-relaxed">
        Mode:{' '}
        <span className="text-ink font-medium">
          {CONVERSATION_MODES.find((m) => m.id === mode)?.title}
        </span>{' '}
        · Format:{' '}
        <span className="text-ink font-medium capitalize">
          {callMode}
        </span>
      </p>
      <button
        type="button"
        onClick={onStart}
        className="ui-primary mt-6 gap-2 px-6"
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
      <h2 className="font-display text-xl font-bold text-ink">
        Looking for a match…
      </h2>
      <p role="status" className="mt-2 text-sm text-muted">
        Searching {countryFilter === 'Anywhere' ? 'worldwide' : countryFilter} for{' '}
        {CONVERSATION_MODES.find((m) => m.id === mode)?.title}.
      </p>
      <button
        type="button"
        onClick={onCancel}
        className="mt-6 rounded-lg border border-field-line bg-subtle px-4 py-2 text-xs font-medium text-ink hover:bg-hover cursor-pointer"
      >
        Cancel search
      </button>
    </motion.div>
  );
}

export function DisconnectedStage({ onStart }: { onStart: () => void }) {
  return (
    <div className="max-w-md text-center px-6 py-12">
      <h2 className="font-display text-xl font-bold text-ink">
        Session ended
      </h2>
      <p className="mt-2 text-sm text-muted">
        Rate your last conversation in the sidebar or start a new match anytime.
      </p>
      <button
        type="button"
        onClick={onStart}
        className="ui-primary mt-6 gap-2 px-5"
      >
        <span>Find next match</span>
      </button>
    </div>
  );
}
