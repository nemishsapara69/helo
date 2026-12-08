import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useChatActions } from './useChatActions';

describe('starting a match', () => {
  it('does not join the queue if the user ends the search while media permission is pending', async () => {
    let resolveMedia!: (value: null) => void;
    const pending = new Promise<null>(resolve => { resolveMedia = resolve; });
    const emit = vi.fn();
    const setter = vi.fn();
    const session = { chatState: 'idle', setChatState: setter, setSessionId: setter, setPartner: setter, setMessages: setter, setDraft: setter, setSpeedTimer: setter, setRatingSubmitted: setter, setIcebreaker: setter, setFriendSent: setter, setFriendReceived: setter, setStatusBanner: setter, typingTimeoutRef: { current: null } };
    const call = { socketRef: { current: { emit } }, cleanupPeerConnection: setter, ensureLocalMedia: () => pending, stopLocalMedia: setter };
    const prefs = { mode: 'just_chat', callMode: 'video', genderFilter: 'everyone', countryFilter: 'Anywhere', language: 'en', interests: [], autoTranslate: true };
    const { result } = renderHook(() => useChatActions({ prefs, session, call, user: null } as unknown as Parameters<typeof useChatActions>[0]));
    let started!: Promise<void>;
    act(() => { started = result.current.joinQueue(); });
    act(() => result.current.handleEndCall());
    await act(async () => { resolveMedia(null); await started; });
    expect(emit).not.toHaveBeenCalledWith('join-queue', expect.anything());
  });
});
