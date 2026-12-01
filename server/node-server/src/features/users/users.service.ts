import { INTERESTS, LANGUAGES, CONVERSATION_MODES } from '@shared/constants';
import { isSafeMediaUrl } from '../../lib/media';
import { slugExists } from './users.repo';
import type { ProfilePatch } from './users.types';

const MAX_SLUG_ATTEMPTS = 100;

export async function uniqueSlug(displayName: string): Promise<string> {
  const base =
    displayName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'member';
  if (!(await slugExists(base))) return base;
  for (let counter = 1; counter < MAX_SLUG_ATTEMPTS; counter += 1) {
    const candidate = `${base}-${counter}`;
    if (!(await slugExists(candidate))) return candidate;
  }
  return `${base}-${Date.now()}`;
}

export function sanitizeInterests(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((i): i is string => typeof i === 'string' && INTERESTS.includes(i)).slice(0, 5);
}

export function validLanguage(value: unknown, fallback = 'en'): string {
  return typeof value === 'string' && LANGUAGES.some((l) => l.code === value) ? value : fallback;
}

export function validMode(value: unknown): string | undefined {
  return typeof value === 'string' && CONVERSATION_MODES.some((m) => m.id === value)
    ? value
    : undefined;
}

export function buildProfilePatch(body: Record<string, unknown>): ProfilePatch {
  const patch: ProfilePatch = {};
  if (typeof body.display_name === 'string' && body.display_name.trim().length >= 2) {
    patch.display_name = body.display_name.trim().slice(0, 40);
  }
  if (body.gender === 'male' || body.gender === 'female' || body.gender === 'non-binary') {
    patch.gender = body.gender;
  }
  if (typeof body.country === 'string' && body.country.trim()) {
    patch.country = body.country.trim().slice(0, 60);
  }
  if (typeof body.bio === 'string' && body.bio.length <= 280) patch.bio = body.bio.trim();
  if (typeof body.avatar === 'string' && isSafeMediaUrl(body.avatar)) patch.avatar = body.avatar;
  if (Array.isArray(body.interests)) patch.interests = sanitizeInterests(body.interests);
  if (typeof body.language === 'string' && LANGUAGES.some((l) => l.code === body.language)) {
    patch.language = body.language;
  }
  if (typeof body.auto_translate === 'boolean') patch.auto_translate = body.auto_translate;
  const mode = validMode(body.default_mode);
  if (mode) patch.default_mode = mode;
  if (body.notifications && typeof body.notifications === 'object') {
    const notifications = body.notifications as Record<string, unknown>;
    patch.notif_email = Boolean(notifications.email);
    patch.notif_push = Boolean(notifications.push);
  }
  return patch;
}
