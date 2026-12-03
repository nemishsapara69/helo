'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Crown } from 'lucide-react';
import type { UserProfile } from '@/lib/api';

type Plan = 'free' | 'plus' | 'premium';
type NavbarUser = UserProfile & { plan?: Plan; plan_renews_at?: string | null };

function renewalDate(value?: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(date);
}

export function NavbarAccount({ user, onLogout, onNavigate, inDrawer = false }: {
  user: NavbarUser | null;
  onLogout: () => void;
  onNavigate?: () => void;
  inDrawer?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname, user]);

  useEffect(() => {
    if (!open) return;

    const items = Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    items[0]?.focus();

    function dismissOutside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (!root.current?.contains(event.target as Node)) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        trigger.current?.focus();
      }
      const index = items.indexOf(document.activeElement as HTMLElement);
      const last = items.length - 1;
      const next = event.key === 'ArrowDown' ? (index + 1) % items.length
        : event.key === 'ArrowUp' ? (index <= 0 ? last : index - 1)
        : event.key === 'Home' ? 0
        : event.key === 'End' ? last
        : -1;
      if (next >= 0) {
        event.preventDefault();
        items[next]?.focus();
      }
    }
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!user) return <Link className="nav-login" href="/login" onClick={onNavigate}>Log in</Link>;

  const plan = user.plan === 'plus' || user.plan === 'premium' ? user.plan : 'free';
  const labels = { free: 'Free', plus: 'Plus', premium: 'Premium' };
  const renewal = plan === 'free' ? '' : renewalDate(user.plan_renews_at);
  const onSelect = () => {
    setOpen(false);
    onNavigate?.();
  };

  return (
    <div
      ref={root}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="nav-icon-button relative rounded-full"
        aria-label={plan === 'free' ? 'Open account menu' : `Open account menu (${labels[plan]})`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="relative grid size-9 place-items-center overflow-hidden rounded-full bg-[var(--accent-soft)] text-sm font-semibold text-[var(--ink)]">
          {user.display_name?.trim().charAt(0).toUpperCase() || '?'}
          {user.avatar && (
            <img src={user.avatar} alt="" referrerPolicy="no-referrer"
              onError={(event) => { event.currentTarget.hidden = true; }}
              className="absolute inset-0 size-full object-cover" />
          )}
        </span>
        {plan === 'plus' && <span aria-hidden="true" className="nav-plan-badge size-3 bg-[var(--accent)]" />}
        {plan === 'premium' && (
          <span aria-hidden="true" className="nav-plan-badge grid size-5 place-items-center bg-amber-300 text-amber-950">
            <Crown className="size-3" />
          </span>
        )}
      </button>
      {open && (
        <div
          ref={menu}
          role="menu"
          aria-label="User profile menu"
          className={`nav-account-menu mt-2 p-2 ${inDrawer ? 'w-[min(15rem,calc(100vw-5rem))]' : 'absolute right-0 w-60'}`}
        >
          <Link role="menuitem" href={`/${user.slug}`} className="nav-menu-item" onClick={onSelect}>Profile</Link>
          <Link role="menuitem" href="/settings" className="nav-menu-item" onClick={onSelect}>Settings</Link>
          <Link role="menuitem" href="/settings" className="nav-menu-item flex-col items-start justify-center" onClick={onSelect}>
            <span>Plan and billing</span>
            <span className="text-xs">Plan: {labels[plan]}{renewal && `, renews on ${renewal}`}</span>
          </Link>
          {plan === 'free' && (
            <Link role="menuitem" href="/settings" className="nav-menu-item" onClick={onSelect}>Upgrade</Link>
          )}
          <button role="menuitem" type="button" className="nav-menu-item w-full" onClick={() => { onSelect(); onLogout(); }}>Log out</button>
        </div>
      )}
    </div>
  );
}
