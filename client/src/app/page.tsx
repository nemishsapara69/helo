'use client';

import { HomePage } from '@/screens/home/HomePage';
import { useOpenConsent } from './providers';

export default function Page() {
  return <HomePage onOpenConsent={useOpenConsent()} />;
}
