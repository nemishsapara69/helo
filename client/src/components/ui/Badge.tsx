'use client';

export interface BadgeProps {
  children: React.ReactNode;
  className?: string;
}

export function Badge({ children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-md border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-white/5 px-2 py-0.5 text-xs font-medium text-neutral-700 dark:text-neutral-300 ${className}`}
    >
      {children}
    </span>
  );
}
