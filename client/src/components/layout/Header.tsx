'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu } from 'lucide-react';
import { LogoMark } from '@/components/ui/Logo';
import { useAuth } from '@/features/auth/context/AuthContext';
import { ThemeToggle } from '@/features/theme/ThemeToggle';
import { NavbarAccount } from './NavbarAccount';
import { MobileMenu } from './MobileMenu';
import { NavLinks } from './NavLinks';

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => setMobileOpen(false), [pathname]);

  useEffect(() => {
    function updateShadow() {
      setScrolled(window.scrollY > 8);
    }
    updateShadow();
    window.addEventListener('scroll', updateShadow, { passive: true });
    return () => window.removeEventListener('scroll', updateShadow);
  }, []);

  const closeDrawer = useCallback(() => setMobileOpen(false), []);

  const handleLogout = async () => {
    closeDrawer();
    router.push('/');
    await logout();
  };

  return (
    <header className="helo-navbar sticky top-0 z-50 h-[72px] border-b backdrop-blur-md" data-scrolled={scrolled}>
      <div className="mx-auto grid h-full max-w-6xl grid-cols-[1fr_auto] items-center gap-2 px-6 md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" aria-label="Helo home" className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg">
          <LogoMark className="size-10" />
          <span aria-hidden="true" className="h-[40px] w-24 bg-current mask-[url(/brand/helo-wordmark.svg)] mask-contain mask-center mask-no-repeat" />
        </Link>

        <div className="hidden md:block"><NavLinks /></div>

        <div className="hidden items-center justify-end gap-2 md:flex">
          <ThemeToggle />
          <NavbarAccount user={user} onLogout={handleLogout} />
        </div>

        <button
          type="button"
          aria-label="Open navigation menu"
          aria-haspopup="dialog"
          aria-expanded={mobileOpen}
          aria-controls={mobileOpen ? 'mobile-navigation' : undefined}
          onClick={() => setMobileOpen(true)}
          className="nav-icon-button md:hidden"
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>
      </div>

      {mobileOpen && (
        <MobileMenu onClose={closeDrawer}>
          <ThemeToggle />
          <NavbarAccount user={user} onLogout={handleLogout} onNavigate={closeDrawer} inDrawer />
        </MobileMenu>
      )}
    </header>
  );
}
