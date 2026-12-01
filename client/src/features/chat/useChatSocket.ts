import { useEffect, useRef } from 'react';
import { createSocket } from '@/lib/socket';
import type { Socket } from 'socket.io-client';
import { registerSessionEvents } from './chatSocketSessionEvents';
import type { ChatMedia } from './useChatMedia';
import type { ChatSessionState } from './useChatSession';
import type { CallMode, ChatMessage, PartnerInfo } from './types';

interface UseChatSocketArgs {
  call: ChatMedia;
  session: ChatSessionState;
  modeRef: { current: string };
  callModeRef: { current: CallMode };
  joinQueue: (overrideMode?: string) => Promise<void>;
}

export function useChatSocket({ call, session, modeRef, callModeRef, joinQueue }: UseChatSocketArgs) {
  const joinQueueRef = useRef(joinQueue);

  const {
    cleanupPeerConnection,
    setupPeerConnection,
    stopLocalMedia,
    socketRef,
    pcRef,
  } = call;
  const {
    setChatState,
    setSessionId,
    setPartner,
    setLastPartner,
    setSharedInterests,
    setNegotiatedCallMode,
    setOnlineStats,
    setSpeedTimer,
    setMessages,
    setPartnerTyping,
    setIcebreaker,
    setIcebreakerLoading,
    setFriendSent,
    setFriendReceived,
    setRatingSubmitted,
    setStatusBanner,
  } = session;

  useEffect(() => {
    const socket = createSocket();
    socketRef.current = socket;

    socket.on('online-count', (stats: { online: number; searching: number; inCalls: number }) => {
      setOnlineStats(stats);
    });

    socket.on('queue-status', () => {
      setChatState('searching');
    });

    socket.on('queue-error', (data: { error?: string }) => {
      setStatusBanner(data?.error || 'Unable to join matchmaking queue.');
      setChatState('idle');
    });

    socket.on(
      'matched',
      async (data: {
        session_id: string;
        is_initiator: boolean;
        mode: string;
        call_mode: CallMode;
        shared_interests: string[];
        other_user: PartnerInfo;
      }) => {
        setSessionId(data.session_id);
        setPartner(data.other_user);
        setLastPartner(data.other_user);
        setSharedInterests(data.shared_interests || []);
        setNegotiatedCallMode(data.call_mode);
        setMessages([
          {
            id: `sys-${Date.now()}`,
            sender: 'system',
            text: `Matched with ${data.other_user.display_name} (${data.other_user.country}). Say hello!`,
            timestamp: new Date().toISOString(),
          },
        ]);
        setIcebreaker(null);
        setFriendSent(false);
        setFriendReceived(false);
        setRatingSubmitted(null);
        setPartnerTyping(false);
        setStatusBanner(null);
        setSpeedTimer(data.mode === 'speed_round' ? 60 : null);
        setChatState(data.call_mode === 'text' ? 'connected' : 'matched');

        await setupPeerConnection(data.is_initiator, data.call_mode);
        if (data.mode === 'deep_talks') {
          socket.emit('get-icebreaker');
        }
      }
    );

    socket.on('offer', async (data: { sdp: RTCSessionDescriptionInit }) => {
      if (!pcRef.current) {
        await setupPeerConnection(false, callModeRef.current);
      }
      const pc = pcRef.current;
      if (!pc || !data?.sdp) return;
      await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('answer', { sdp: answer });
      setChatState('connected');
    });

    socket.on('answer', async (data: { sdp: RTCSessionDescriptionInit }) => {
      const pc = pcRef.current;
      if (!pc || !data?.sdp) return;
      await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
      setChatState('connected');
    });

    socket.on('ice-candidate', async (data: { candidate: RTCIceCandidateInit }) => {
      const pc = pcRef.current;
      if (!pc || !data?.candidate) return;
      try {
        await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
      } catch {
        // ignore stale candidates
      }
    });

    socket.on('receive-message', (msg: ChatMessage) => {
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      if (msg.sender === 'partner') {
        setPartnerTyping(false);
      }
    });

    socket.on('typing', (data: { isTyping: boolean }) => {
      setPartnerTyping(Boolean(data?.isTyping));
    });

    registerSessionEvents({
      socket,
      session,
      cleanupPeerConnection,
      modeRef,
      joinQueueRef,
    });

    return () => {
      cleanupPeerConnection();
      stopLocalMedia();
      socket.disconnect();
    };
  }, [
    cleanupPeerConnection,
    setupPeerConnection,
    stopLocalMedia,
    socketRef,
    pcRef,
    setChatState,
    setFriendReceived,
    setFriendSent,
    setIcebreaker,
    setIcebreakerLoading,
    setLastPartner,
    setMessages,
    setNegotiatedCallMode,
    setOnlineStats,
    setPartner,
    setPartnerTyping,
    setRatingSubmitted,
    setSessionId,
    setSharedInterests,
    setSpeedTimer,
    setStatusBanner,
    callModeRef,
    modeRef,
  ]);
}
