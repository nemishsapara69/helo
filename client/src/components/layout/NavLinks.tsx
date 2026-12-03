'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Chat', to: '/chat' },
  { label: 'Stories', to: '/stories' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Safety', to: '/safety' },
];

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className={onNavigate ? 'grid gap-1' : 'flex items-center gap-1'}>
      {NAV_ITEMS.map(({ label, to }) => (
        <Link
          key={to}
          href={to}
          onClick={onNavigate}
          aria-current={pathname === to ? 'page' : undefined}
          className="nav-item"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
