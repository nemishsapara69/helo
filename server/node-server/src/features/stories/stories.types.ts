import type { StoryPrivacy } from '@shared/types';

export interface StoryRow {
  id: string;
  author_id: string | null;
  author_name: string;
  author_handle: string;
  category: string;
  title: string;
  caption: string;
  media_url: string;
  privacy: StoryPrivacy;
  location: string;
  created_at: Date;
  deleted_at: Date | null;
}

export interface CreateStoryInput {
  author_id: string;
  author_name: string;
  author_handle: string;
  category: string;
  title: string;
  caption: string;
  media_url: string;
  privacy: StoryPrivacy;
  location: string;
}
