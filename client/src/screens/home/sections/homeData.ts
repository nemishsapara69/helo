import { Lock, ShieldCheck, SlidersHorizontal, UserCheck, type LucideIcon } from 'lucide-react';

export const COMMUNITY_PEOPLE = [
  {
    name: 'Sofia',
    fullName: 'Sofia Morales',
    slug: 'sofia-morales',
    country: 'Spain',
    language: 'Spanish',
    mode: 'Language Practice',
    interests: ['Design', 'Travel', 'Coffee'],
    variant: 0,
  },
  {
    name: 'Arjun',
    fullName: 'Arjun Nair',
    slug: 'arjun-nair',
    country: 'India',
    language: 'Hindi',
    mode: 'Deep Talks',
    interests: ['Tech', 'Astronomy', 'Music'],
    variant: 1,
  },
  {
    name: 'Emma',
    fullName: 'Emma Wright',
    slug: 'emma-wright',
    country: 'United Kingdom',
    language: 'English',
    mode: 'Make a Friend',
    interests: ['Music', 'Books', 'Cinema'],
    variant: 2,
  },
  {
    name: 'Lucas',
    fullName: 'Lucas Weber',
    slug: 'lucas-weber',
    country: 'Germany',
    language: 'German',
    mode: 'Language Practice',
    interests: ['Cycling', 'History', 'Podcasts'],
    variant: 3,
  },
  {
    name: 'Yuki',
    fullName: 'Yuki Tanaka',
    slug: 'yuki-tanaka',
    country: 'Japan',
    language: 'Japanese',
    mode: 'Just Chat',
    interests: ['Photography', 'Cooking', 'Anime'],
    variant: 4,
  },
  {
    name: 'Omar',
    fullName: 'Omar Hassan',
    slug: 'omar-hassan',
    country: 'Egypt',
    language: 'Arabic',
    mode: 'Speed Round',
    interests: ['Design', 'Startups', 'Chess'],
    variant: 5,
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'I avoided speaking Spanish out loud for two years. Pairing on Language Practice with live inline translation got me speaking daily within three weeks.',
    name: 'Lucas Weber',
    meta: 'Product Engineer · Berlin',
  },
  {
    quote:
      'Filtering by Music and Acoustic Guitar introduced me to a session player in Mumbai. We wrote a full bridge together over a 25-minute call.',
    name: 'Emma Wright',
    meta: 'Songwriter · Bristol',
  },
  {
    quote:
      'The 60-second Speed Round removes awkward small talk. You share one genuine thought, laugh, and move cleanly to the next conversation.',
    name: 'Omar Hassan',
    meta: 'UX Designer · Cairo',
  },
  {
    quote:
      'Being able to verify age without uploading a passport made me comfortable signing up, and the instant block and report tools feel dependable.',
    name: 'Sofia Morales',
    meta: 'Visual Designer · Madrid',
  },
  {
    quote:
      'Deep Talks prompts skip past "where are you from" and jump straight to questions people actually care about answering.',
    name: 'Arjun Nair',
    meta: 'Audio Researcher · Bengaluru',
  },
  {
    quote:
      'I showed a rainy evening walk in Kyoto live on video while learning about winters in Montreal. It felt like stepping out of my bubble.',
    name: 'Yuki Tanaka',
    meta: 'Photographer · Kyoto',
  },
];

export interface SafetyPillar {
  icon: LucideIcon;
  title: string;
  description: string;
}

export const SAFETY_PILLARS: SafetyPillar[] = [
  {
    icon: UserCheck,
    title: 'ID-free 18+ verification',
    description:
      'Strict date-of-birth enforcement compliant with DPDP Act guidelines without requiring government document uploads.',
  },
  {
    icon: ShieldCheck,
    title: 'Trust scores & live moderation',
    description:
      'Community ratings and prioritized human review keep bad actors out while rewarding respectful conversations.',
  },
  {
    icon: Lock,
    title: 'Peer-to-peer WebRTC encryption',
    description:
      'Audio and video streams travel directly between participants over encrypted WebRTC channels.',
  },
  {
    icon: SlidersHorizontal,
    title: 'One-tap skip, block & report',
    description:
      'End any call immediately with zero friction, block repeat matches permanently, and flag violations in two clicks.',
  },
];
