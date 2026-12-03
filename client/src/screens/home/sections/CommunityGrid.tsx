'use client';

import Link from 'next/link';

import { ArrowRight } from 'lucide-react';
import { PersonAvatar } from '@/components/ui/Avatar';
import { COMMUNITY_PEOPLE } from './homeData';

interface CommunityGridProps {
  onOpenChat: () => void;
  onConnect: () => void;
}

export function CommunityGrid({ onOpenChat, onConnect }: CommunityGridProps) {
  return (
    <section className="border-b border-neutral-200 dark:border-white/10 bg-neutral-50/70 dark:bg-[#17151D]/50">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
              People you can meet on Helo
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-neutral-600 dark:text-neutral-300">
              Filter by country, language, and up to five shared interests before matching.
            </p>
          </div>
          <Link
            href="/chat"
            className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 inline-flex items-center gap-1.5 whitespace-nowrap"
            onClick={(e) => {
              e.preventDefault();
              onOpenChat();
            }}
          >
            <span>Open matching studio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COMMUNITY_PEOPLE.map((person) => (
            <div
              key={person.slug}
              className="relative flex items-start justify-between gap-4 rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] p-5 motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:z-10 motion-safe:hover:scale-[1.035]"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <PersonAvatar name={person.fullName} variant={person.variant} size="lg" />
                <div className="min-w-0">
                  <h3 className="font-display text-base font-semibold text-neutral-950 dark:text-white truncate">
                    {person.fullName}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {person.country} · {person.language}
                  </p>
                  <p className="mt-2 text-xs text-neutral-700 dark:text-neutral-300">
                    {person.interests.join(' · ')}
                  </p>
                  <p className="mt-2 text-xs font-medium text-blue-700 dark:text-blue-400">
                    {person.mode}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onConnect}
                className="shrink-0 rounded-lg border border-neutral-200 dark:border-white/15 px-3 py-1.5 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:border-blue-600 hover:text-blue-700 dark:hover:border-blue-500 dark:hover:text-blue-400 transition-colors cursor-pointer"
              >
                Connect
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
