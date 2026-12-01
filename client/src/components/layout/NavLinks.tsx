'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Chat', to: '/chat' },
  { label: 'Stories', to: '/stories' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Safety', to: '/safety' },
];

export function NavLinks({ isDark }: { isDark: boolean }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.to;
        return (
          <Link
            key={item.to}
            href={item.to}
            className={`text-base font-medium whitespace-nowrap shrink-0 transition-colors hover:underline underline-offset-4 ${
              isDark
                ? active
                  ? 'text-white'
                  : 'text-neutral-300 hover:text-white'
                : active
                  ? 'text-neutral-950'
                  : 'text-neutral-600 hover:text-neutral-950'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
