'use client';

import Link from 'next/link';

import { ArrowRight } from 'lucide-react';
import { PersonAvatar } from '@/components/ui/Avatar';
import { MediaImage } from '@/components/ui/MediaImage';
import type { UserProfile } from '@/lib/api';
import { COMMUNITY_PEOPLE } from './homeData';

interface HeroProps {
  user: UserProfile | null;
  onStart: () => void;
  onPerson: (mode: string) => void;
}

export function Hero({ user, onStart, onPerson }: HeroProps) {
  return (
    <section className="border-b border-neutral-200 dark:border-white/10 bg-linear-to-b from-[#faf8f1] to-white dark:from-[#18132b] dark:to-[#0E0A1C]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-3">
                1-on-1 Video · Audio · Translated Text
              </p>
              <h1
                className="font-display font-bold tracking-tight text-neutral-950 dark:text-white leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)', textWrap: 'balance' }}
              >
                Meet new people, instantly.
              </h1>
              <p className="mt-5 text-base sm:text-lg leading-relaxed text-neutral-600 dark:text-neutral-300 max-w-xl">
                Have spontaneous 1-on-1 conversations across borders. Match by shared interests,
                pick from five conversation modes, and speak freely with live message translation
                in 28+ languages.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={onStart}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-base font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Start chatting</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                {user ? (
                  <Link
                    href={`/${user.slug}`}
                    className="inline-flex items-center justify-center rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-white/5 px-5 py-3 text-sm font-semibold text-neutral-800 dark:text-neutral-100 hover:bg-neutral-50 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
                  >
                    View my profile
                  </Link>
                ) : (
                  <Link
                    href="/login?tab=signup"
                    className="inline-flex items-center justify-center rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-white/5 px-5 py-3 text-sm font-semibold text-neutral-800 dark:text-neutral-100 hover:bg-neutral-50 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
                  >
                    Create free account
                  </Link>
                )}
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-neutral-200 dark:border-white/10 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-600 dark:text-neutral-400">
              <span>ID-free age check</span>
              <span aria-hidden="true" className="text-neutral-300 dark:text-white/20">
                ·
              </span>
              <span>Live moderation</span>
              <span aria-hidden="true" className="text-neutral-300 dark:text-white/20">
                ·
              </span>
              <span>Real-time translation</span>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="relative overflow-hidden rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-100 dark:bg-[#17151D] aspect-video lg:flex-1">
              <MediaImage
                src="/src/assets/images/hero_video_chat_1795686521049.jpg"
                alt="Person smiling during a live 1-on-1 Helo video conversation"
                className="w-full h-full object-cover"
                fallbackTitle="Helo Live Video Chat"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-4 text-white">
                <p className="text-sm font-medium">
                  Matched by shared interests · Encrypted WebRTC video
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {COMMUNITY_PEOPLE.map((person) => (
                <button
                  key={person.slug}
                  type="button"
                  aria-label={`${person.name}, ${person.country}. Select ${person.mode}`}
                  onClick={() => onPerson(person.mode.toLowerCase().replace(/\s+/g, '_'))}
                  className="group flex flex-col items-center rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] p-2.5 hover:border-blue-600 dark:hover:border-blue-500 transition-colors text-center cursor-pointer"
                >
                  <PersonAvatar name={person.fullName} variant={person.variant} size="md" />
                  <span className="mt-1.5 text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate max-w-full">
                    {person.name}
                  </span>
                  <span className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate max-w-full">
                    {person.country}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
