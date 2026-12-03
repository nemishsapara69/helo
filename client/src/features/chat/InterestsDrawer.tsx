'use client';

import { useEffect, useId, useRef } from 'react';
import { INTERESTS } from '@shared/constants';

interface InterestsDrawerProps {
  interests: string[];
  onToggle: (interest: string) => void;
  onClose: () => void;
}

export function InterestsDrawer({ interests, onToggle, onClose }: InterestsDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  function dismiss() {
    dialogRef.current?.close();
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      aria-describedby={descriptionId}
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-line bg-panel/90 p-0 text-ink shadow-2xl backdrop-blur-xl backdrop:bg-black/25 backdrop:backdrop-blur-sm"
    >
      <div className="p-4 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id={headingId} className="text-base font-semibold">Interests</h2>
            <p id={descriptionId} className="mt-1 text-sm text-muted">
              Choose up to 5 interests for better matches. <span aria-live="polite">{interests.length}/5 selected</span>
            </p>
          </div>
          <button type="button" onClick={dismiss} className="ui-primary min-h-9 shrink-0">
            Done
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((item) => {
            const selected = interests.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => onToggle(item)}
                aria-pressed={selected}
                aria-disabled={!selected && interests.length >= 5}
                className={`min-h-9 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                  selected
                    ? 'cursor-pointer border-action bg-action text-on-action'
                    : 'cursor-pointer border-line bg-panel text-ink hover:bg-hover aria-disabled:cursor-not-allowed aria-disabled:bg-subtle aria-disabled:text-muted'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}
