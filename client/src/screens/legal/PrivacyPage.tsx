'use client';

import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { PRIVACY_SECTIONS } from '@/content/legal';
import { LegalDocument } from './LegalDocument';

export function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 dark:bg-[#0E0A1C] text-neutral-900 dark:text-neutral-100 transition-colors">
      <Header />
      <LegalDocument title="Privacy Policy" sections={PRIVACY_SECTIONS} />
      <Footer />
    </div>
  );
}
