'use client';

import { MediaImage } from '@/components/ui/MediaImage';
import type { StoryItem } from '@/lib/api';

interface StoryCardProps {
  story: StoryItem;
  onOpen: () => void;
}

export function StoryCard({ story, onOpen }: StoryCardProps) {
  return (
    <article className="overflow-hidden rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] flex flex-col">
      <button
        type="button"
        onClick={onOpen}
        className="aspect-[4/3] w-full overflow-hidden bg-neutral-100 dark:bg-[#0E0A1C] cursor-pointer block"
      >
        <MediaImage
          src={story.media_url}
          alt={story.title}
          className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
          fallbackTitle={story.category}
        />
      </button>
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {story.category} · {story.location}
          </p>
          <h2 className="mt-1.5 font-display text-lg font-semibold text-neutral-950 dark:text-white leading-snug">
            {story.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
            {story.caption}
          </p>
        </div>
        <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-white/10 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
          <span className="font-medium text-neutral-900 dark:text-neutral-100">
            {story.author_name}
          </span>
          <span>{story.author_handle}</span>
        </div>
      </div>
    </article>
  );
}
