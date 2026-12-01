import { Ban, Eye, Lock, ShieldCheck, UserCheck, type LucideIcon } from 'lucide-react';

export interface SafetyFeature {
  icon: LucideIcon;
  title: string;
  description: string;
}

export const SAFETY_FEATURES: SafetyFeature[] = [
  {
    icon: UserCheck,
    title: 'Age-gated 18+ access',
    description:
      'Birthdate validation under DPDP Act guidelines keeps the platform strictly for adults without storing government ID scans.',
  },
  {
    icon: Lock,
    title: 'Encrypted peer-to-peer streams',
    description:
      'WebRTC audio and video connect directly between browsers using DTLS-SRTP encryption.',
  },
  {
    icon: ShieldCheck,
    title: 'Dynamic trust scores',
    description:
      'Post-session ratings reward respectful participants and flag accounts showing repeated disruptive behavior.',
  },
  {
    icon: Ban,
    title: 'Instant skip & permanent block',
    description: 'One tap ends any session and prevents future pairing with that account.',
  },
  {
    icon: Eye,
    title: 'Active moderation console',
    description:
      'Submitted reports enter a prioritized review queue with immediate suspension powers for violations.',
  },
];

export const SAFETY_TIPS = [
  'Never share personal financial details, home addresses, or private phone numbers with strangers.',
  'Use a neutral background or blur sensitive documents before turning on your camera.',
  'Start in Text or Audio mode if you prefer to get comfortable before enabling video.',
  'Trust your instincts—click Next or End immediately if a conversation makes you uncomfortable.',
  'Use the Report button whenever someone violates nudity, harassment, spam, or 18+ rules.',
  'Keep your account password unique and never share login details.',
  'Be mindful of cultural differences and practice patience in Language Practice mode.',
  'Review your privacy and data export controls regularly in Settings.',
];

export const MODERATION_STEPS = [
  {
    step: '01. Detection',
    body: 'Users flag harassment, nudity, spam, or underage concerns in two clicks directly from the call bar.',
  },
  {
    step: '02. Review',
    body: 'Trust-and-safety moderators inspect open reports alongside account history and trust score signals.',
  },
  {
    step: '03. Action',
    body: 'Confirmed violations result in immediate session termination and account suspension.',
  },
];

export const HOTLINES = [
  { region: 'United States', service: '988 Suicide & Crisis Lifeline', contact: 'Call or text 988' },
  { region: 'United Kingdom', service: 'Samaritans', contact: 'Call 116 123' },
  { region: 'European Union', service: 'EU Emergency & Helpline', contact: 'Call 112 / 116 123' },
  { region: 'India', service: 'Tele-MANAS / Kiran', contact: 'Call 14416 or 1800-599-0019' },
  { region: 'Australia', service: 'Lifeline Australia', contact: 'Call 13 11 14' },
  { region: 'Global', service: 'Find A Helpline Directory', contact: 'findahelpline.com' },
];
