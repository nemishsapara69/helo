'use client';

import Link from 'next/link';

import { PersonAvatar } from '@/components/ui/Avatar';
import type { UserProfile } from '@/lib/api';
import { NAV_ITEMS } from './NavLinks';

interface MobileMenuProps {
  isDark: boolean;
  user: UserProfile | null;
  onClose: () => void;
  onLogout: () => void;
}

export function MobileMenu({ isDark, user, onClose, onLogout }: MobileMenuProps) {
  return (
    <div
      className={`md:hidden border-t px-4 py-4 space-y-2 ${
        isDark
          ? 'bg-[#17151D] border-white/10 text-neutral-100'
          : 'bg-white border-neutral-200 text-neutral-900'
      }`}
    >
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.to}
          href={item.to}
          onClick={onClose}
          className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-neutral-100 dark:hover:bg-white/10"
        >
          {item.label}
        </Link>
      ))}
      {user ? (
        <>
          <Link
            href="/settings"
            onClick={onClose}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-neutral-100 dark:hover:bg-white/10"
          >
            <PersonAvatar name={user.display_name} src={user.avatar} size="sm" />
            <span>Settings ({user.display_name})</span>
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-neutral-100 dark:hover:bg-white/10 cursor-pointer"
          >
            Log out
          </button>
        </>
      ) : (
        <Link
          href="/login"
          onClick={onClose}
          className="mt-2 block w-full rounded-lg bg-blue-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-blue-700"
        >
          Log in
        </Link>
      )}
    </div>
  );
}
