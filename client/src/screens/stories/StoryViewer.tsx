'use client';

import type { Dispatch, SetStateAction } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MediaImage } from '@/components/ui/MediaImage';
import type { StoryItem } from '@/lib/api';

interface StoryViewerProps {
  stories: StoryItem[];
  viewerIndex: number;
  progress: number;
  activeStory: StoryItem;
  setViewerIndex: Dispatch<SetStateAction<number | null>>;
}

export function StoryViewer({
  stories,
  viewerIndex,
  progress,
  activeStory,
  setViewerIndex,
}: StoryViewerProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Story viewer"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-neutral-900 text-white border border-white/15">
        <div className="absolute top-0 inset-x-0 z-20 p-3 flex gap-1">
          {stories.map((s, idx) => (
            <div key={s.id} className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full bg-white transition-all duration-100"
                style={{
                  width:
                    idx < viewerIndex ? '100%' : idx === viewerIndex ? `${progress}%` : '0%',
                }}
              />
            </div>
          ))}
        </div>

        <div className="absolute top-6 inset-x-0 z-20 px-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">{activeStory.author_name}</p>
            <p className="text-xs text-neutral-300">
              {activeStory.category} · {activeStory.location}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setViewerIndex(null)}
            aria-label="Close story viewer"
            className="rounded-full bg-black/50 p-1.5 text-white hover:bg-black/75 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="aspect-[3/4] w-full relative overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStory.id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="w-full h-full relative"
            >
              <MediaImage
                src={activeStory.media_url}
                alt={activeStory.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-6">
                <h3 className="font-display text-lg font-bold">{activeStory.title}</h3>
                <p className="mt-1.5 text-sm text-neutral-200 leading-relaxed">
                  {activeStory.caption}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={() => setViewerIndex((i) => (i !== null && i > 0 ? i - 1 : 0))}
          aria-label="Previous story"
          className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/75 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() =>
            setViewerIndex((i) => (i !== null && i + 1 < stories.length ? i + 1 : null))
          }
          aria-label="Next story"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/75 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
