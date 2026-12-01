'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { CONVERSATION_MODES } from '@shared/constants';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/features/auth/context/AuthContext';
import { Hero } from './sections/Hero';
import { CommunityGrid } from './sections/CommunityGrid';
import { ModeExplorer } from './sections/ModeExplorer';
import { TranslationSandbox } from './sections/TranslationSandbox';
import { HowItWorks } from './sections/HowItWorks';
import { Testimonials } from './sections/Testimonials';
import { SafetySection } from './sections/SafetySection';
import { FinalCta } from './sections/FinalCta';

interface HomePageProps {
  onOpenConsent?: () => void;
}

export function HomePage({ onOpenConsent }: HomePageProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [selectedMode, setSelectedMode] = useState<string>(CONVERSATION_MODES[0].id);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Music', 'Travel', 'Languages']);
  const [demoText, setDemoText] = useState('Hey! Do you want to practice Spanish or talk about travel?');
  const [demoTargetLang, setDemoTargetLang] = useState('es');
  const [demoTranslation, setDemoTranslation] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);

  const goChat = (query = '') => {
    const destination = '/chat' + query;
    router.push(user ? destination : '/login?next=' + encodeURIComponent(destination));
  };

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : prev.length < 5
          ? [...prev, interest]
          : prev
    );
  };

  const handleRunTranslationPreview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoText.trim()) return;
    if (!user) {
      router.push('/login?next=%2F');
      return;
    }
    setTranslating(true);
    setTranslateError(null);
    try {
      const res = await apiRequest<{ translatedText: string; detectedSource: string }>(
        '/api/ai/translate',
        {
          method: 'POST',
          body: JSON.stringify({ text: demoText, target_language: demoTargetLang }),
        }
      );
      setDemoTranslation(res.translatedText);
    } catch (err) {
      setTranslateError(err instanceof Error ? err.message : 'Unable to translate right now.');
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0E0A1C] text-neutral-900 dark:text-neutral-100 transition-colors">
      <Header />

      <main className="flex-1">
        <Hero
          user={user}
          onStart={() => goChat()}
          onPerson={(mode) => goChat(`?mode=${encodeURIComponent(mode)}`)}
        />
        <CommunityGrid onOpenChat={() => goChat()} onConnect={() => goChat()} />
        <ModeExplorer
          selectedMode={selectedMode}
          onSelectMode={setSelectedMode}
          onTry={(modeId) => goChat(`?mode=${modeId}`)}
        />
        <TranslationSandbox
          demoText={demoText}
          onDemoText={setDemoText}
          targetLang={demoTargetLang}
          onTargetLang={setDemoTargetLang}
          translation={demoTranslation}
          translating={translating}
          error={translateError}
          onSubmit={handleRunTranslationPreview}
          selectedInterests={selectedInterests}
          onToggleInterest={toggleInterest}
          onMatch={() => goChat(`?interests=${encodeURIComponent(selectedInterests.join(','))}`)}
        />
        <HowItWorks />
        <Testimonials />
        <SafetySection />
        <FinalCta onStart={() => goChat()} />
      </main>

      <Footer onOpenConsent={onOpenConsent} />
    </div>
  );
}
