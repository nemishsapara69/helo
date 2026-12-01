'use client';

import Link from 'next/link';

import { ArrowRight } from 'lucide-react';
import { TESTIMONIALS } from './homeData';

export function Testimonials() {
  return (
    <section className="border-b border-neutral-200 dark:border-white/10 bg-neutral-50/70 dark:bg-[#17151D]/50">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
              Real conversations, real stories
            </h2>
            <p className="mt-1.5 text-base text-neutral-600 dark:text-neutral-300">
              How people around the world use Helo for language practice, creativity, and friendship.
            </p>
          </div>
          <Link
            href="/stories"
            className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 inline-flex items-center gap-1.5"
          >
            <span>Browse all stories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.name}
              className="flex flex-col justify-between rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] p-6"
            >
              <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                “{item.quote}”
              </p>
              <footer className="mt-5 pt-4 border-t border-neutral-100 dark:border-white/10">
                <p className="text-sm font-semibold text-neutral-950 dark:text-white">{item.name}</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">{item.meta}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
