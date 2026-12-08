import { useCallback, useEffect, useRef } from 'react';
import type { FormEvent } from 'react';
import { getAccessToken, type UserProfile } from '@/lib/api';
import type { ChatMedia } from './useChatMedia';
import type { ChatPreferences } from './useChatPreferences';
import type { ChatSessionState } from './useChatSession';

interface UseChatActionsArgs {
  prefs: ChatPreferences;
  session: ChatSessionState;
  call: ChatMedia;
  user: UserProfile | null;
}

export function useChatActions({ prefs, session, call, user }: UseChatActionsArgs) {
  const searchGeneration = useRef(0);
  useEffect(() => () => { searchGeneration.current++; }, []);
  const { mode, callMode, genderFilter, countryFilter, language, interests, autoTranslate } = prefs;
  const {
    sessionId,
    chatState,
    lastPartner,
    draft,
    friendReceived,
    setChatState,
    setSessionId,
    setPartner,
    setMessages,
    setDraft,
    setSpeedTimer,
    setRatingSubmitted,
    setIcebreaker,
    setFriendSent,
    setFriendReceived,
    setStatusBanner,
    typingTimeoutRef,
  } = session;
  const {
    socketRef,
    cleanupPeerConnection,
    ensureLocalMedia,
    hasMic,
    toggleMic,
    stopLocalMedia,
    hasCamera,
    toggleCamera,
    setMediaNotice,
  } = call;

  const joinQueue = useCallback(
    async (overrideMode?: string) => {
      const generation = ++searchGeneration.current;
      const targetMode = overrideMode || mode;
      session.setStatusBanner(null);
      setPartner(null);
      setSessionId(null);
      setMessages([]);
      setIcebreaker(null);
      setSpeedTimer(null);
      setRatingSubmitted(null);

      // Enter the visible searching state before waiting for a browser media
      // permission prompt. Otherwise the controls look unresponsive while
      // getUserMedia is pending.
      setChatState('searching');
      await ensureLocalMedia(callMode);
      if (generation !== searchGeneration.current) return;
      socketRef.current?.emit('join-queue', {
        token: getAccessToken(),
        displayName: user?.display_name,
        country: user?.country || 'United States',
        gender: user?.gender || 'non-binary',
        genderFilter,
        countryFilter,
        mode: targetMode,
        callMode,
        language,
        interests,
        autoTranslate,
      });
    },
    [
      autoTranslate,
      callMode,
      countryFilter,
      ensureLocalMedia,
      genderFilter,
      interests,
      language,
      mode,
      session,
      setChatState,
      setIcebreaker,
      setMessages,
      setPartner,
      setRatingSubmitted,
      setSessionId,
      setSpeedTimer,
      socketRef,
      user,
    ]
  );

  const handleNext = () => {
    cleanupPeerConnection();
    socketRef.current?.emit('next');
    joinQueue();
  };

  const handleEndCall = () => {
    searchGeneration.current++;
    cleanupPeerConnection();
    stopLocalMedia();
    socketRef.current?.emit('leave-session');
    setSpeedTimer(null);
    setPartner(null);
    setSessionId(null);
    setChatState('disconnected');
    setStatusBanner('Call ended.');
  };

  const handleToggleMic = () => {
    if (hasMic) {
      toggleMic();
    } else if (!isInActiveSession) {
      void ensureLocalMedia(callMode, false, 'microphone');
    }
  };

  const handleToggleCam = () => {
    if (hasCamera) {
      toggleCamera();
    } else if (!isInActiveSession) {
      setMediaNotice('Requesting camera access…');
      void ensureLocalMedia('video', true, 'camera');
    }
  };

  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !sessionId) return;
    socketRef.current?.emit('send-message', { text });
    socketRef.current?.emit('typing', { isTyping: false });
    setDraft('');
  };

  const handleDraftChange = (val: string) => {
    setDraft(val);
    if (!sessionId) return;
    socketRef.current?.emit('typing', { isTyping: val.trim().length > 0 });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit('typing', { isTyping: false });
    }, 1500);
  };

  const handleRatePartner = (rating: 'up' | 'down') => {
    if (!lastPartner) return;
    socketRef.current?.emit('rate-partner', { userId: lastPartner.id, rating });
    setRatingSubmitted(rating);
  };

  const handleFriendAction = () => {
    if (friendReceived) {
      // We received a request — accept it
      socketRef.current?.emit('friend-accept');
      setFriendSent(true);
      setFriendReceived(false);
    } else {
      // Send a new request
      socketRef.current?.emit('friend-request');
      setFriendSent(true);
    }
  };

  const isInActiveSession = chatState === 'matched' || chatState === 'connected';

  return {
    joinQueue,
    handleNext,
    handleEndCall,
    handleToggleMic,
    handleToggleCam,
    handleSendMessage,
    handleDraftChange,
    handleRatePartner,
    handleFriendAction,
    isInActiveSession,
  };
}

export type ChatActions = ReturnType<typeof useChatActions>;
