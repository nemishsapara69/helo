/**
 * Accepts the same media URLs the original app accepted:
 * bundled story images, small inline data URLs, or http(s) URLs.
 */
export function isSafeMediaUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/src/assets/')) return true;
  if (url.startsWith('data:image/')) return url.length < 300_000;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const DEFAULT_STORY_IMAGE = '/src/assets/images/story_friendship_1795686520171.jpg';
