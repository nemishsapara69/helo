'use client';

import type { InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  labelClassName?: string;
}

const DEFAULT_INPUT =
  'w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-blue-600 focus:outline-none';

export function Input({ label, id, className, labelClassName, ...props }: InputProps) {
  return (
    <>
      {label && (
        <label
          htmlFor={id}
          className={
            labelClassName ??
            'block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1'
          }
        >
          {label}
        </label>
      )}
      <input id={id} className={className ?? DEFAULT_INPUT} {...props} />
    </>
  );
}
