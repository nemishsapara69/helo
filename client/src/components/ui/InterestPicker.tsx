'use client';

export interface InterestPickerProps {
  options: string[];
  selected: string[];
  onToggle: (item: string) => void;
  hoverStyle?: 'border' | 'background';
}

const BASE = 'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer';
const SELECTED = 'border-blue-600 bg-blue-600 text-white';

export function InterestPicker({
  options,
  selected,
  onToggle,
  hoverStyle = 'border',
}: InterestPickerProps) {
  const unselected =
    hoverStyle === 'background'
      ? 'border-neutral-200 dark:border-white/10 bg-white dark:bg-white/5 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/10'
      : 'border-neutral-200 dark:border-white/10 bg-white dark:bg-white/5 text-neutral-700 dark:text-neutral-300 hover:border-neutral-400 dark:hover:border-white/25';

  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((item) => {
        const active = selected.includes(item);
        return (
          <button
            key={item}
            type="button"
            onClick={() => onToggle(item)}
            className={`${BASE} ${active ? SELECTED : unselected}`}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}
