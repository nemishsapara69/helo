'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { FAQ_CATEGORIES, FAQ_ITEMS, type FaqCategory } from '@/content/faq';

export function FaqPage() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<FaqCategory | 'All'>('Getting Started');
  const [openId, setOpenId] = useState<string | null>('gs-1');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const matchesCat = q ? true : activeCategory === 'All' || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [query, activeCategory]);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0E0A1C] text-neutral-900 dark:text-neutral-100 transition-colors">
      <Header />

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 sm:px-6 py-12">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 dark:text-white">
            Frequently Asked Questions
          </h1>
          <p className="mt-2 text-base text-neutral-600 dark:text-neutral-300">
            Clear answers on matching, real-time translation, privacy, and technical setup.
          </p>
        </div>

        <div className="mt-8 relative">
          <Search className="w-4 h-4 text-neutral-400 dark:text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all 20 questions…"
            aria-label="Search FAQ"
            className="w-full rounded-xl border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#17151D] pl-10 pr-4 py-3 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-blue-600 focus:outline-none"
          />
        </div>

        {!query.trim() && (
          <div className="mt-6 flex flex-wrap gap-1.5 pb-4 border-b border-neutral-200 dark:border-white/10">
            {FAQ_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-neutral-900 dark:bg-blue-600 text-white'
                    : 'bg-neutral-100 dark:bg-white/5 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <div className="mt-6 divide-y divide-neutral-200 dark:divide-white/10 border border-neutral-200 dark:border-white/10 rounded-xl bg-white dark:bg-[#17151D]">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
              No questions matched “{query}”. Try another term or email support@Helo.com.
            </div>
          ) : (
            filtered.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-neutral-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <div>
                      {query.trim() && (
                        <p className="text-[11px] font-medium text-blue-700 dark:text-blue-400 mb-0.5">
                          {item.category}
                        </p>
                      )}
                      <span className="text-sm sm:text-base font-semibold text-neutral-950 dark:text-white">
                        {item.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-neutral-500 dark:text-neutral-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="px-5 pb-5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300"
                      >
                        {item.answer}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-10 rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#17151D] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-neutral-950 dark:text-white">
              Still have a question?
            </h2>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
              Our support team responds within one business day.
            </p>
          </div>
          <a
            href="mailto:support@Helo.com"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            Contact support@Helo.com
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}
