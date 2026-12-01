'use client';

import type { ReactNode } from 'react';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  overlayClassName?: string;
  panelClassName?: string;
}

export function Modal({
  open,
  onClose,
  label,
  children,
  overlayClassName = 'bg-black/75',
  panelClassName = 'w-full max-w-md rounded-xl border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#17151D] p-6 text-neutral-900 dark:text-neutral-100',
}: ModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${overlayClassName}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={panelClassName}>{children}</div>
    </div>
  );
}
