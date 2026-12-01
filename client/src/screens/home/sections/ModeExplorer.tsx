'use client';

import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CONVERSATION_MODES } from '@shared/constants';
import { ConnectionArcGraphic } from '@/components/graphics/LiveMatchGraphic';

interface ModeExplorerProps {
  selectedMode: string;
  onSelectMode: (mode: string) => void;
  onTry: (modeId: string) => void;
}

export function ModeExplorer({ selectedMode, onSelectMode, onTry }: ModeExplorerProps) {
  const activeMode = CONVERSATION_MODES.find((m) => m.id === selectedMode) || CONVERSATION_MODES[0];

  return (
    <section className="border-b border-neutral-200 dark:border-white/10 bg-white dark:bg-[#0E0A1C]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
        <div className="max-w-2xl mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
            Five conversation modes for every mood
          </h2>
          <p className="mt-2 text-base text-neutral-600 dark:text-neutral-300">
            Switch modes anytime inside the chat studio—from 60-second speed rounds to guided deep talks.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Conversation modes"
          className="flex flex-wrap gap-2 pb-6 border-b border-neutral-200 dark:border-white/10"
        >
          {CONVERSATION_MODES.map((mode) => {
            const active = mode.id === selectedMode;
            return (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectMode(mode.id)}
                className={`relative rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'text-white'
                    : 'bg-neutral-100 dark:bg-white/5 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-white/10'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="home-mode-pill"
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-lg bg-neutral-900 dark:bg-blue-600"
                  />
                )}
                <span className="relative z-10">{mode.title}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeMode.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4"
              >
                <p className="text-xs font-medium text-blue-700 dark:text-blue-400">Selected Mode</p>
                <h3 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
                  {activeMode.title}
                </h3>
                <p className="text-base text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  {activeMode.description}
                </p>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">{activeMode.detail}</p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onTry(activeMode.id)}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    <span>Try {activeMode.title}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            <ConnectionArcGraphic modeId={activeMode.id} />
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 gap-3">
            {CONVERSATION_MODES.map((mode, idx) => (
              <motion.button
                key={mode.id}
                type="button"
                whileHover={{ y: -1 }}
                transition={{ duration: 0.14 }}
                onClick={() => onSelectMode(mode.id)}
                className={`flex items-center justify-between rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  mode.id === selectedMode
                    ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-600/15'
                    : 'border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] hover:border-neutral-300 dark:hover:border-white/25'
                }`}
              >
                <div>
                  <span className="text-xs font-mono text-neutral-400 dark:text-neutral-500 mr-2 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    {mode.title}
                  </span>
                </div>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  {mode.id === 'speed_round' ? '60s timer' : 'Instant match'}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
