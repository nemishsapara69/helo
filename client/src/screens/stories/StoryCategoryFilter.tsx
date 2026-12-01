'use client';

import { STORY_CATEGORIES } from './storyCategories';

interface StoryCategoryFilterProps {
  active: string;
  onChange: (category: string) => void;
}

export function StoryCategoryFilter({ active, onChange }: StoryCategoryFilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 pb-6 border-b border-neutral-200 dark:border-white/10 mb-8">
      {STORY_CATEGORIES.map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => onChange(cat)}
          className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            active === cat
              ? 'bg-neutral-900 dark:bg-blue-600 text-white'
              : 'bg-neutral-100 dark:bg-white/5 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-white/10'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
