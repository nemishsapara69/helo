import type { StoryDTO } from '@shared/types';
import { iso } from '../../lib/dates';
import type { StoryRow } from './stories.types';

export function toStoryDTO(row: StoryRow): StoryDTO {
  return {
    id: row.id,
    author_name: row.author_name,
    author_handle: row.author_handle,
    category: row.category,
    title: row.title,
    caption: row.caption,
    media_url: row.media_url,
    privacy: row.privacy,
    created_at: iso(row.created_at),
    location: row.location,
  };
}
