import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Image from 'next/image';
import { Providers } from './providers';
import { SiteIntro } from '@/components/layout/SiteIntro';
import { initializeTheme } from '@/features/theme/theme';
import '@/styles/index.css';

const title = 'Helo — Meet New People, Instantly';
const description = 'Meet new people around the world with instant 1-on-1 video, audio, and translated text chat.';

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: 'website' },
  twitter: { card: 'summary_large_image' },
  icons: '/brand/logo.png',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initializeTheme }} /></head>
      <body className="bg-canvas text-ink antialiased">
        <SiteIntro />
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden">
          <Image src="/brand/logo.png" width={540} height={650} alt="" loading="eager" unoptimized className="h-[min(70vh,650px)] w-auto object-contain opacity-[0.035] mix-blend-multiply dark:mix-blend-screen" />
        </div>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-100 focus:bg-white focus:p-3 focus:text-neutral-950">
          Skip to content
        </a>
        <Providers><div id="main-content" tabIndex={-1} className="relative z-10">{children}</div></Providers>
      </body>
    </html>
  );
}
