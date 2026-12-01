import { describe, expect, it } from 'vitest';
import {
  buildProfilePatch,
  sanitizeInterests,
  validLanguage,
  validMode,
} from '../../src/features/users/users.service';

describe('sanitizeInterests', () => {
  it('keeps only known interests and caps the list at five', () => {
    expect(
      sanitizeInterests(['Music', 'Nope', 'Travel', 'Chess', 'Art', 'Books', 'Gaming', 'Coffee'])
    ).toEqual(['Music', 'Travel', 'Chess', 'Art', 'Books']);
  });

  it('treats a non-array as empty', () => {
    expect(sanitizeInterests('Music')).toEqual([]);
    expect(sanitizeInterests(undefined)).toEqual([]);
  });
});

describe('validLanguage and validMode', () => {
  it('accepts known values and falls back otherwise', () => {
    expect(validLanguage('es')).toBe('es');
    expect(validLanguage('xx')).toBe('en');
    expect(validLanguage(undefined, 'fr')).toBe('fr');
    expect(validMode('deep_talks')).toBe('deep_talks');
    expect(validMode('not-a-mode')).toBeUndefined();
  });
});

describe('buildProfilePatch', () => {
  it('trims names and countries and clamps their length', () => {
    expect(buildProfilePatch({ display_name: '  Maya  ' }).display_name).toBe('Maya');
    expect(buildProfilePatch({ display_name: 'x' }).display_name).toBeUndefined();
    expect(
      buildProfilePatch({ display_name: 'a'.repeat(50) }).display_name
    ).toHaveLength(40);
    expect(
      buildProfilePatch({ country: '  ' + 'b'.repeat(80) }).country
    ).toHaveLength(60);
  });

  it('accepts a 280-character bio and ignores anything longer', () => {
    expect(buildProfilePatch({ bio: 'b'.repeat(280) }).bio).toHaveLength(280);
    expect(buildProfilePatch({ bio: 'b'.repeat(281) }).bio).toBeUndefined();
  });

  it('only accepts safe avatar urls', () => {
    expect(buildProfilePatch({ avatar: 'https://cdn.example.com/a.png' }).avatar).toBe(
      'https://cdn.example.com/a.png'
    );
    expect(buildProfilePatch({ avatar: 'javascript:alert(1)' }).avatar).toBeUndefined();
  });

  it('filters interests through the allow-list', () => {
    expect(buildProfilePatch({ interests: ['Music', 'Hacking'] }).interests).toEqual(['Music']);
    expect(buildProfilePatch({ interests: 'Music' }).interests).toBeUndefined();
  });

  it('maps notifications onto the two boolean columns', () => {
    const patch = buildProfilePatch({ notifications: { email: true, push: false } });
    expect(patch.notif_email).toBe(true);
    expect(patch.notif_push).toBe(false);
  });

  it('ignores invalid enumerations and unknown fields', () => {
    const patch = buildProfilePatch({
      gender: 'robot',
      language: 'xx',
      default_mode: 'nope',
      trust_score: 100,
      banned: true,
    });
    expect(patch).toEqual({});
  });

  it('builds a combined patch from valid fields', () => {
    const patch = buildProfilePatch({
      display_name: 'Iris',
      gender: 'female',
      country: 'Japan',
      bio: 'Hello',
      interests: ['Music'],
      language: 'ja',
      auto_translate: false,
      default_mode: 'language_practice',
    });

    expect(patch).toEqual({
      display_name: 'Iris',
      gender: 'female',
      country: 'Japan',
      bio: 'Hello',
      interests: ['Music'],
      language: 'ja',
      auto_translate: false,
      default_mode: 'language_practice',
    });
  });
});
