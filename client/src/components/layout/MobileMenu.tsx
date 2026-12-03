'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { NavLinks } from './NavLinks';

export function MobileMenu({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    const desktop = matchMedia('(min-width: 768px)');
    if (desktop.matches) {
      onClose();
      return;
    }

    const previousFocus = document.activeElement;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    desktop.addEventListener('change', onClose);
    return () => {
      desktop.removeEventListener('change', onClose);
      document.body.style.overflow = overflow;
      dialog.close();
      if (!desktop.matches && previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      id="mobile-navigation"
      aria-label="Navigation menu"
      className="nav-drawer"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="nav-drawer-panel">
        <div className="mb-4 flex justify-end">
          <button type="button" aria-label="Close navigation menu" onClick={onClose} className="nav-icon-button">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <NavLinks onNavigate={onClose} />
        <div className="mt-5 flex flex-col items-start gap-3 border-t border-[var(--line)] pt-4">{children}</div>
      </div>
    </dialog>
  );
}
