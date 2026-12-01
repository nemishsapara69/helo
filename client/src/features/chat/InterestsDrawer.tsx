'use client';

import { INTERESTS } from '@shared/constants';

interface InterestsDrawerProps {
  interests: string[];
  onToggle: (interest: string) => void;
  onClose: () => void;
}

export function InterestsDrawer({ interests, onToggle, onClose }: InterestsDrawerProps) {
  return (
    <div className="rounded-lg border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0E0A1C] p-3">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
          Select up to 5 interests for smarter matching ({interests.length}/5)
        </p>
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
        >
          Done
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {INTERESTS.map((item) => {
          const selected = interests.includes(item);
          return (
            <button
              key={item}
              type="button"
              onClick={() => onToggle(item)}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                selected
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-neutral-200 dark:border-white/10 bg-white dark:bg-white/5 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/10'
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}
