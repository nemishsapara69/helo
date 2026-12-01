'use client';

import type { ReactNode } from 'react';

export interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] ${className}`}
    >
      {children}
    </div>
  );
}
