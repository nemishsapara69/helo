import { describe, expect, it } from 'vitest';
import { hashPassword, randomToken, safeCompare, sha256Hex, verifyPassword } from '../../src/lib/password';
import { ageFromDob, dateOnly } from '../../src/lib/dates';
import { isSafeMediaUrl } from '../../src/lib/media';

describe('password hashing', () => {
  it('verifies the correct password and rejects the wrong one', () => {
    const hash = hashPassword('correct horse battery staple');
    expect(verifyPassword('correct horse battery staple', hash)).toBe(true);
    expect(verifyPassword('wrong password', hash)).toBe(false);
  });

  it('produces a unique salt per hash', () => {
    expect(hashPassword('same')).not.toEqual(hashPassword('same'));
  });

  it('rejects malformed stored hashes', () => {
    expect(verifyPassword('x', 'not-a-hash')).toBe(false);
    expect(verifyPassword('x', '')).toBe(false);
  });

  it('hashes tokens deterministically for lookup', () => {
    const token = randomToken(16);
    expect(sha256Hex(token)).toBe(sha256Hex(token));
    expect(sha256Hex(token)).toHaveLength(64);
  });

  it('compares secrets without leaking length', () => {
    expect(safeCompare('abc', 'abc')).toBe(true);
    expect(safeCompare('abc', 'abd')).toBe(false);
  });
});

describe('dates', () => {
  it('computes age from an ISO date', () => {
    expect(ageFromDob('2000-01-01')).toBeGreaterThanOrEqual(18);
  });

  it('rejects bogus dates', () => {
    expect(ageFromDob('not-a-date')).toBe(0);
  });

  it('normalises date-only columns', () => {
    expect(dateOnly('1999-05-14')).toBe('1999-05-14');
  });
});

describe('media url safety', () => {
  it('accepts bundled assets, small data urls, and https', () => {
    expect(isSafeMediaUrl('/src/assets/images/a.jpg')).toBe(true);
    expect(isSafeMediaUrl('data:image/png;base64,AAAA')).toBe(true);
    expect(isSafeMediaUrl('https://cdn.example.com/a.jpg')).toBe(true);
  });

  it('rejects javascript: and malformed urls', () => {
    expect(isSafeMediaUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeMediaUrl('not a url')).toBe(false);
  });
});
