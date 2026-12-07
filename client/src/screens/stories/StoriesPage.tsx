'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import { Plus } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { apiRequest, type StoryItem } from '@/lib/api';
import { useAuth } from '@/features/auth/context/AuthContext';
import { StoryBubbles } from './StoryBubbles';
import { StoryCategoryFilter } from './StoryCategoryFilter';
import { StoryCard } from './StoryCard';
import { StoryViewer } from './StoryViewer';
import { StoryCreateModal } from './StoryCreateModal';
import { StoryAuthPromptModal } from './StoryAuthPromptModal';
import { useStoryCreator } from './useStoryCreator';

export function StoriesPage() {
  const { user, loading: authLoading } = useAuth();
  const [stories, setStories] = useState<StoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);

  const creator = useStoryCreator({
    user,
    onCreated: (story) => {
      setStories((prev) => [story, ...prev]);
      setCreateOpen(false);
    },
  });

  useEffect(() => {
    let active = true;
    apiRequest<{ stories: StoryItem[] }>('/api/stories')
      .then((res) => {
        if (active) setStories(res.stories);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (viewerIndex === null || stories.length === 0) return;
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setViewerIndex((curr) => {
            if (curr === null) return null;
            return curr + 1 < stories.length ? curr + 1 : null;
          });
          return 0;
        }
        return prev + 2;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [viewerIndex, stories.length]);

  const filteredStories =
    categoryFilter === 'All' ? stories : stories.filter((s) => s.category === categoryFilter);

  const activeViewerStory = viewerIndex !== null ? stories[viewerIndex] : null;

  const handleCreateStoryClick = () => {
    if (authLoading) return;
    if (!user) {
      setAuthPromptOpen(true);
      return;
    }
    setCreateOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0E0A1C] text-neutral-900 dark:text-neutral-100 transition-colors">
      <Header />

      <main className="flex-1">
        <section className="border-b border-neutral-200 dark:border-white/10 bg-neutral-50/70 dark:bg-[#17151D]/60">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 dark:text-white">
                  Community Stories
                </h1>
                <p className="mt-2 text-base text-neutral-600 dark:text-neutral-300 max-w-2xl">
                  Moments shared by people who met through Helo—from language breakthroughs to late-night acoustic jams.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCreateStoryClick}
                disabled={authLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create a story</span>
              </button>
            </div>

            <StoryBubbles stories={stories} onOpen={setViewerIndex} />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
          <StoryCategoryFilter active={categoryFilter} onChange={setCategoryFilter} />

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-80 rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-100 dark:bg-[#17151D] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStories.map((story) => {
                const actualIndex = stories.findIndex((s) => s.id === story.id);
                return (
                  <StoryCard
                    key={story.id}
                    story={story}
                    onOpen={() => setViewerIndex(actualIndex >= 0 ? actualIndex : 0)}
                  />
                );
              })}
            </div>
          )}

          <div className="mt-16 rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-950 dark:bg-[#17151D] p-8 sm:p-10 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl font-bold">Start your own story</h2>
              <p className="mt-1.5 text-sm text-neutral-300">
                Meet someone new in seconds and see where one conversation leads.
              </p>
            </div>
            <Link
              href="/chat"
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              Start chatting
            </Link>
          </div>
        </section>
      </main>

      {activeViewerStory && viewerIndex !== null && (
        <StoryViewer
          stories={stories}
          viewerIndex={viewerIndex}
          progress={progress}
          activeStory={activeViewerStory}
          setViewerIndex={setViewerIndex}
        />
      )}

      {createOpen && (
        <StoryCreateModal creator={creator} onClose={() => setCreateOpen(false)} />
      )}

      {authPromptOpen && <StoryAuthPromptModal onClose={() => setAuthPromptOpen(false)} />}

      <Footer />
    </div>
  );
}
