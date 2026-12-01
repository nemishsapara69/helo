'use client';

import { PersonAvatar } from '@/components/ui/Avatar';
import type { StoryItem } from '@/lib/api';

interface StoryBubblesProps {
  stories: StoryItem[];
  onOpen: (index: number) => void;
}

export function StoryBubbles({ stories, onOpen }: StoryBubblesProps) {
  return (
    <div className="mt-10 pt-2 flex items-start gap-5 overflow-x-auto pb-3">
      {stories.slice(0, 8).map((story, idx) => (
        <button
          key={story.id}
          type="button"
          onClick={() => onOpen(idx)}
          className="flex flex-col items-center gap-2 shrink-0 group cursor-pointer"
        >
          <div className="p-1 rounded-full group-hover:scale-105 transition-transform">
            <div className="rounded-full ring-2 ring-blue-600 overflow-hidden">
              <PersonAvatar name={story.author_name} variant={idx} size="lg" />
            </div>
          </div>
          <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200 max-w-[76px] truncate">
            {story.author_name.split(' ')[0]}
          </span>
        </button>
      ))}
    </div>
  );
}
