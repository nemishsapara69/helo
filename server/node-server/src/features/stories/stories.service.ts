import { z } from 'zod';
import type { createStorySchema } from './stories.schemas';
import { DEFAULT_STORY_IMAGE, isSafeMediaUrl } from '../../lib/media';
import type { UserRow } from '../users/users.types';
import { insertStory } from './stories.repo';
import type { StoryRow } from './stories.types';

type CreateStoryBody = z.infer<typeof createStorySchema>;

export function normalizeStoryMedia(mediaUrl?: string): string {
  if (!mediaUrl || !mediaUrl.trim() || !isSafeMediaUrl(mediaUrl.trim())) {
    return DEFAULT_STORY_IMAGE;
  }
  return mediaUrl.trim();
}

export function createStory(user: UserRow, body: CreateStoryBody): Promise<StoryRow> {
  return insertStory({
    author_id: user.id,
    author_name: user.display_name,
    author_handle: `@${user.slug}`,
    category: body.category?.trim().slice(0, 24) || 'Friendship',
    title: body.title,
    caption: body.caption,
    media_url: normalizeStoryMedia(body.media_url),
    privacy: body.privacy === 'community' ? 'community' : 'public',
    location: body.location?.trim().slice(0, 48) || 'Global',
  });
}
