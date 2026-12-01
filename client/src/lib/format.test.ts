import { describe, expect, it } from 'vitest';
import { initials, relativeTime, truncate } from './format';

describe('initials', () => {
  it('uses the first and last word', () => {
    expect(initials('Sofia Morales')).toBe('SM');
  });

  it('handles single names and empty input', () => {
    expect(initials('Sofia')).toBe('SO');
    expect(initials('   ')).toBe('?');
  });
});

describe('truncate', () => {
  it('leaves short text untouched', () => {
    expect(truncate('hello', 10)).toBe('hello');
  });

  it('adds an ellipsis when cutting text', () => {
    expect(truncate('hello world', 8)).toBe('hello w…');
    expect(truncate('hello', 0)).toBe('');
  });
});

describe('relativeTime', () => {
  const now = new Date('2026-11-30T12:00:00.000Z');

  it('formats recent times', () => {
    expect(relativeTime('2026-11-30T11:59:30.000Z', now)).toBe('just now');
    expect(relativeTime('2026-11-30T11:55:00.000Z', now)).toBe('5 minutes ago');
  });

  it('formats larger units and invalid input', () => {
    expect(relativeTime('2026-11-29T12:00:00.000Z', now)).toBe('1 day ago');
    expect(relativeTime('2025-11-30T12:00:00.000Z', now)).toBe('1 year ago');
    expect(relativeTime('not-a-date', now)).toBe('');
  });
});
