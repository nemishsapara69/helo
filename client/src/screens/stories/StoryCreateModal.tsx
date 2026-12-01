'use client';

import { X } from 'lucide-react';
import { STORY_CATEGORIES } from './storyCategories';
import type { StoryCreator } from './useStoryCreator';

interface StoryCreateModalProps {
  creator: StoryCreator;
  onClose: () => void;
}

export function StoryCreateModal({ creator, onClose }: StoryCreateModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create a story"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    >
      <div className="w-full max-w-lg rounded-xl border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#17151D] p-6 text-neutral-900 dark:text-neutral-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold">Share a Helo story</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={creator.handleCreateStory} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="story-author"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
              >
                Your name
              </label>
              <input
                id="story-author"
                type="text"
                required
                value={creator.authorName}
                onChange={(e) => creator.setAuthorName(e.target.value)}
                className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
                placeholder="Alex Rivera"
              />
            </div>
            <div>
              <label
                htmlFor="story-location"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
              >
                City / Country
              </label>
              <input
                id="story-location"
                type="text"
                value={creator.location}
                onChange={(e) => creator.setLocation(e.target.value)}
                className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
                placeholder="Austin, US"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="story-category"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
              >
                Category
              </label>
              <select
                id="story-category"
                value={creator.category}
                onChange={(e) => creator.setCategory(e.target.value)}
                className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
              >
                {STORY_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="story-privacy"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
              >
                Visibility
              </label>
              <select
                id="story-privacy"
                value={creator.privacy}
                onChange={(e) => creator.setPrivacy(e.target.value as 'public' | 'community')}
                className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
              >
                <option value="public">Public feed</option>
                <option value="community">Signed-in members only</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="story-title"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
            >
              Story headline
            </label>
            <input
              id="story-title"
              type="text"
              required
              value={creator.title}
              onChange={(e) => creator.setTitle(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
              placeholder="How a 10-minute chat turned into a language swap"
            />
          </div>

          <div>
            <label
              htmlFor="story-caption"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
            >
              Story details
            </label>
            <textarea
              id="story-caption"
              rows={3}
              required
              value={creator.caption}
              onChange={(e) => creator.setCaption(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0E0A1C] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
              placeholder="Tell the community what happened…"
            />
          </div>

          <div>
            <label
              htmlFor="story-photo"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
            >
              Upload photo (optional)
            </label>
            <input
              id="story-photo"
              type="file"
              accept="image/*"
              onChange={creator.handleMediaFile}
              className="block w-full text-xs text-neutral-600 dark:text-neutral-400 file:mr-3 file:rounded-lg file:border file:border-neutral-300 dark:file:border-white/15 file:bg-neutral-50 dark:file:bg-white/5 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-neutral-800 dark:file:text-neutral-200"
            />
          </div>

          {creator.formError && (
            <p className="text-xs text-red-600 dark:text-red-400">{creator.formError}</p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-neutral-300 dark:border-white/15 px-4 py-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-white/5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creator.saving}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
            >
              {creator.saving ? 'Publishing…' : 'Publish story'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
