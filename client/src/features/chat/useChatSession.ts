import { useEffect, useRef, useState } from 'react';
import type { ChatMessage, ChatState, CallMode, PartnerInfo } from './types';

export function useChatSession() {
  const [chatState, setChatState] = useState<ChatState>('idle');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [partner, setPartner] = useState<PartnerInfo | null>(null);
  const [lastPartner, setLastPartner] = useState<PartnerInfo | null>(null);
  const [sharedInterests, setSharedInterests] = useState<string[]>([]);
  const [negotiatedCallMode, setNegotiatedCallMode] = useState<CallMode>('video');
  const [onlineStats, setOnlineStats] = useState({ online: 1, searching: 0, inCalls: 0 });
  const [speedTimer, setSpeedTimer] = useState<number | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [icebreaker, setIcebreaker] = useState<string | null>(null);
  const [icebreakerLoading, setIcebreakerLoading] = useState(false);
  const [friendSent, setFriendSent] = useState(false);
  const [friendReceived, setFriendReceived] = useState(false);
  const [ratingSubmitted, setRatingSubmitted] = useState<'up' | 'down' | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, partnerTyping]);

  return {
    chatState,
    setChatState,
    sessionId,
    setSessionId,
    partner,
    setPartner,
    lastPartner,
    setLastPartner,
    sharedInterests,
    setSharedInterests,
    negotiatedCallMode,
    setNegotiatedCallMode,
    onlineStats,
    setOnlineStats,
    speedTimer,
    setSpeedTimer,
    messages,
    setMessages,
    draft,
    setDraft,
    partnerTyping,
    setPartnerTyping,
    icebreaker,
    setIcebreaker,
    icebreakerLoading,
    setIcebreakerLoading,
    friendSent,
    setFriendSent,
    friendReceived,
    setFriendReceived,
    ratingSubmitted,
    setRatingSubmitted,
    statusBanner,
    setStatusBanner,
    messagesEndRef,
    typingTimeoutRef,
  };
}

export type ChatSessionState = ReturnType<typeof useChatSession>;
