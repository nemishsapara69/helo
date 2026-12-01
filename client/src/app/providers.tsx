'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { ThemeProvider } from '@/features/theme/context/ThemeContext';
import { CookieBanner } from '@/components/layout/CookieBanner';

const ConsentContext = createContext(() => {});

export function useOpenConsent() {
  return useContext(ConsentContext);
}

export function Providers({ children }: { children: ReactNode }) {
  const [consentOpen, setConsentOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <ThemeProvider>
          <ConsentContext.Provider value={() => setConsentOpen(true)}>
            {children}
            <CookieBanner forceOpen={consentOpen} onClose={() => setConsentOpen(false)} />
          </ConsentContext.Provider>
        </ThemeProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
