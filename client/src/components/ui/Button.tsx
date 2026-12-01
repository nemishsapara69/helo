'use client';

import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'danger' | 'secondary' | 'neutral';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  secondary:
    'border border-neutral-300 dark:border-white/15 bg-white dark:bg-white/5 text-neutral-800 dark:text-neutral-100 hover:bg-neutral-50 dark:hover:bg-white/10',
  neutral:
    'border border-neutral-200 dark:border-white/15 bg-neutral-50 dark:bg-white/5 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-white/10',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({ variant = 'primary', className = '', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-lg font-semibold transition-colors cursor-pointer disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
