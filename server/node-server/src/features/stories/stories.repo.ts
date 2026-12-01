import { query } from '../../db/pool';
import type { CreateStoryInput, StoryRow } from './stories.types';

const STORY_COLUMNS = `
  id, author_id, author_name, author_handle, category, title, caption,
  media_url, privacy, location, created_at, deleted_at
`;

export async function listStories(includeCommunity: boolean): Promise<StoryRow[]> {
  const result = await query<StoryRow>(
    `SELECT ${STORY_COLUMNS} FROM stories
      WHERE deleted_at IS NULL AND ($1::boolean OR privacy = 'public')
      ORDER BY created_at DESC LIMIT 100`,
    [includeCommunity]
  );
  return result.rows;
}

export async function insertStory(input: CreateStoryInput): Promise<StoryRow> {
  const result = await query<StoryRow>(
    `INSERT INTO stories
       (author_id, author_name, author_handle, category, title, caption, media_url, privacy, location)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING ${STORY_COLUMNS}`,
    [
      input.author_id,
      input.author_name,
      input.author_handle,
      input.category,
      input.title,
      input.caption,
      input.media_url,
      input.privacy,
      input.location,
    ]
  );
  return result.rows[0]!;
}

export async function findStoriesByAuthorName(name: string): Promise<StoryRow[]> {
  const result = await query<StoryRow>(
    `SELECT ${STORY_COLUMNS} FROM stories
      WHERE deleted_at IS NULL AND lower(author_name) = lower($1)
      ORDER BY created_at DESC`,
    [name]
  );
  return result.rows;
}

export async function countStories(): Promise<number> {
  const result = await query<{ count: string }>(
    'SELECT count(*)::text AS count FROM stories WHERE deleted_at IS NULL'
  );
  return Number(result.rows[0]?.count ?? 0);
}
