'use client';

import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

/** Redirects signed-out visitors to the login screen, preserving the origin. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const search = useSearchParams().toString();
  useEffect(() => {
    if (!loading && !user) {
      const destination = search ? pathname + '?' + search : pathname;
      router.replace('/login?next=' + encodeURIComponent(destination));
    }
  }, [loading, user, router, pathname, search]);

  if (loading) return <p className="p-8" role="status">Checking your session…</p>;
  if (!user) {
    return null;
  }
  return <>{children}</>;
}
