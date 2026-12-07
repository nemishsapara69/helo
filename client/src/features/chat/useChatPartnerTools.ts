import { useCallback } from 'react';
import { apiRequest } from '@/lib/api';
import type { Socket } from 'socket.io-client';
import type { ChatMedia } from './useChatMedia';
import type { ChatPreferences } from './useChatPreferences';
import type { ChatSessionState } from './useChatSession';

interface UseChatPartnerToolsArgs {
  prefs: ChatPreferences;
  session: ChatSessionState;
  call: ChatMedia;
}

export function useChatPartnerTools({ prefs, session, call }: UseChatPartnerToolsArgs) {
  const { mode, interests } = prefs;
  const {
    sessionId,
    setStatusBanner,
    setIcebreaker,
    setIcebreakerLoading,
    setPartner,
    setSessionId,
    setChatState,
    setSpeedTimer,
  } = session;
  const { socketRef, cleanupPeerConnection } = call;

  const handleRequestIcebreaker = useCallback(async () => {
    setIcebreakerLoading(true);
    setStatusBanner(null);
    if (sessionId && socketRef.current) {
      socketRef.current.emit('get-icebreaker');
      // Safety timeout: if server doesn't respond in 10s, unblock the button
      const timeout = setTimeout(() => {
        setIcebreakerLoading((prev) => {
          if (prev) setStatusBanner('Icebreaker request timed out. Try again.');
          return false;
        });
      }, 10000);
      // Store cleanup reference so resolved event clears it
      (socketRef.current as Socket & { _icebreakerTimeout?: ReturnType<typeof setTimeout> })._icebreakerTimeout =
        timeout;
      return;
    }
    try {
      const res = await apiRequest<{ icebreaker: string }>('/api/ai/icebreaker', {
        method: 'POST',
        body: JSON.stringify({ mode, shared_interests: interests }),
      });
      setIcebreaker(res.icebreaker);
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      setStatusBanner(
        message.includes('GEMINI_API_KEY')
          ? 'Icebreaker is temporarily unavailable. Please try again later.'
          : message || 'Unable to generate icebreaker.'
      );
    } finally {
      setIcebreakerLoading(false);
    }
  }, [
    interests,
    mode,
    sessionId,
    setIcebreaker,
    setIcebreakerLoading,
    setStatusBanner,
    socketRef,
  ]);

  const handleBlockPartner = useCallback(async () => {
    if (!sessionId) return;
    try {
      await apiRequest(`/api/users/session/${encodeURIComponent(sessionId)}/block`, {
        method: 'POST',
      });
    } catch {
      // still disconnect cleanly
    }
    setStatusBanner('User blocked for future sessions.');
    cleanupPeerConnection();
    socketRef.current?.emit('leave-session');
    setSpeedTimer(null);
    setPartner(null);
    setSessionId(null);
    setChatState('disconnected');
  }, [
    cleanupPeerConnection,
    sessionId,
    setChatState,
    setPartner,
    setSessionId,
    setSpeedTimer,
    setStatusBanner,
    socketRef,
  ]);

  return { handleRequestIcebreaker, handleBlockPartner };
}
