import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CONVERSATION_MODES, INTERESTS } from '@shared/constants';
import type { UserProfile } from '@/lib/api';

export function useChatPreferences(user: UserProfile | null) {
  const searchParams = useSearchParams();

  const initialMode = useMemo(() => {
    const m = searchParams.get('mode');
    return CONVERSATION_MODES.some((item) => item.id === m)
      ? (m as string)
      : (user?.default_mode as string) || 'just_chat';
  }, [searchParams, user?.default_mode]);

  const initialInterests = useMemo(() => {
    const raw = searchParams.get('interests');
    if (raw) {
      return raw
        .split(',')
        .map((s) => s.trim())
        .filter((s) => INTERESTS.includes(s))
        .slice(0, 5);
    }
    return user?.interests?.slice(0, 5) || ['Music', 'Travel'];
  }, [searchParams, user?.interests]);

  const [mode, setMode] = useState(initialMode);
  const [genderFilter, setGenderFilter] = useState<'everyone' | 'male' | 'female'>('everyone');
  const [countryFilter, setCountryFilter] = useState('Anywhere');
  const [language, setLanguage] = useState(user?.language || 'en');
  const [interests, setInterests] = useState<string[]>(initialInterests);
  const [autoTranslate, setAutoTranslate] = useState(user?.auto_translate ?? true);
  const [showInterestsDrawer, setShowInterestsDrawer] = useState(false);
  const initializedUser = useRef(user?.id ?? null);

  useEffect(() => {
    if (!user || initializedUser.current === user.id) return;
    initializedUser.current = user.id;
    setMode(initialMode);
    setInterests(initialInterests);
    setLanguage(user.language || 'en');
    setAutoTranslate(user.auto_translate ?? true);
  }, [user, initialMode, initialInterests]);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item)
        ? prev.filter((x) => x !== item)
        : prev.length < 5
          ? [...prev, item]
          : prev
    );
  };

  return {
    mode,
    setMode,
    callMode: 'video' as const,
    genderFilter,
    setGenderFilter,
    countryFilter,
    setCountryFilter,
    language,
    setLanguage,
    interests,
    setInterests,
    autoTranslate,
    setAutoTranslate,
    showInterestsDrawer,
    setShowInterestsDrawer,
    toggleInterest,
  };
}

export type ChatPreferences = ReturnType<typeof useChatPreferences>;
