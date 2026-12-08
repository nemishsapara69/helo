import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useChatPreferences } from './useChatPreferences';
import type { UserProfile } from '@/lib/api';

vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams() }));

describe('chat preferences', () => {
  it('loads saved interests and language when the account arrives after initial render', () => {
    const { result, rerender } = renderHook(({ user }: { user: UserProfile | null }) => useChatPreferences(user), { initialProps: { user: null } });
    const user = { id: '123', interests: ['Books', 'Cooking'], language: 'es', default_mode: 'just_chat', auto_translate: false } as UserProfile;
    rerender({ user });
    expect(result.current.interests).toEqual(['Books', 'Cooking']);
    expect(result.current.language).toBe('es');
    expect(result.current.autoTranslate).toBe(false);
  });
});
