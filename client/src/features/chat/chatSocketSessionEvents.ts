import type { Socket } from 'socket.io-client';
import type { ChatSessionState } from './useChatSession';

interface SessionEventDeps {
  socket: Socket;
  session: ChatSessionState;
  cleanupPeerConnection: () => void;
  modeRef: { current: string };
  joinQueueRef: { current: (overrideMode?: string) => Promise<void> };
}

/** Registers the lifecycle, icebreaker, speed-round, and friendship events. */
export function registerSessionEvents({
  socket,
  session,
  cleanupPeerConnection,
  modeRef,
  joinQueueRef,
}: SessionEventDeps) {
  const {
    setChatState,
    setSessionId,
    setPartner,
    setPartnerTyping,
    setSpeedTimer,
    setMessages,
    setIcebreaker,
    setIcebreakerLoading,
    setFriendSent,
    setFriendReceived,
    setStatusBanner,
  } = session;

  socket.on('icebreaker', (data: { text: string }) => {
    setIcebreakerLoading(false);
    setIcebreaker(data.text);
    // Clear any pending safety timeout
    const s = socket as Socket & { _icebreakerTimeout?: ReturnType<typeof setTimeout> };
    if (s._icebreakerTimeout) {
      clearTimeout(s._icebreakerTimeout);
      s._icebreakerTimeout = undefined;
    }
  });

  socket.on('icebreaker-error', (data: { error?: string }) => {
    setIcebreakerLoading(false);
    setStatusBanner(data?.error || 'Could not generate icebreaker.');
    const s = socket as Socket & { _icebreakerTimeout?: ReturnType<typeof setTimeout> };
    if (s._icebreakerTimeout) {
      clearTimeout(s._icebreakerTimeout);
      s._icebreakerTimeout = undefined;
    }
  });

  socket.on('speed-round-tick', (data: { remaining: number }) => {
    setSpeedTimer(data.remaining);
  });

  socket.on('speed-round-ended', () => {
    setSpeedTimer(0);
    setStatusBanner('60-second Speed Round complete. Finding your next match…');
    cleanupPeerConnection();
    setPartner(null);
    setSessionId(null);
    // Emit 'next' to clean up the session on the server, then immediately re-join
    socket.emit('next');
    // Re-enter the matchmaking queue for the next speed round
    setTimeout(() => {
      joinQueueRef.current(modeRef.current);
    }, 300);
  });

  socket.on('friend-request', () => {
    setFriendReceived(true);
    setMessages((prev) => [
      ...prev,
      {
        id: `sys-friend-${Date.now()}`,
        sender: 'system',
        text: 'Your conversation partner sent a Make-a-Friend connect request.',
        timestamp: new Date().toISOString(),
      },
    ]);
  });

  socket.on('friend-accepted', () => {
    setFriendSent(true);
    setFriendReceived(false);
    setMessages((prev) => [
      ...prev,
      {
        id: `sys-friend-accepted-${Date.now()}`,
        sender: 'system',
        text: '🎉 You are now friends! Your connection has been saved.',
        timestamp: new Date().toISOString(),
      },
    ]);
  });

  socket.on('partner-left', () => {
    cleanupPeerConnection();
    setSpeedTimer(null);
    setPartnerTyping(false);
    setChatState('disconnected');
    setPartner(null);
    setMessages((prev) => [
      ...prev,
      {
        id: `sys-left-${Date.now()}`,
        sender: 'system',
        text: 'Your partner left the conversation.',
        timestamp: new Date().toISOString(),
      },
    ]);
  });
}
