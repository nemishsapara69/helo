export type FaqCategory = 'Getting Started' | 'Safety & Privacy' | 'Features' | 'Account & Technical';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  'Getting Started',
  'Safety & Privacy',
  'Features',
  'Account & Technical',
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'gs-1',
    category: 'Getting Started',
    question: 'Do I need to create an account before starting a chat?',
    answer:
      'You can enter the chat studio right away to explore, or create a free account to save up to five interests, sync your preferred language, and build a community trust score.',
  },
  {
    id: 'gs-2',
    category: 'Getting Started',
    question: 'Is Helo free to use?',
    answer:
      'Yes. Matching, 1-on-1 video/audio/text calls, all five conversation modes, and real-time message translation are available free of charge.',
  },
  {
    id: 'gs-3',
    category: 'Getting Started',
    question: 'How does interest matching work?',
    answer:
      'Select up to five interests from 28 topics. Our matchmaking queue prioritizes pairing you with someone online who shares one or more of those topics and highlights your overlap at the start of the call.',
  },
  {
    id: 'gs-4',
    category: 'Getting Started',
    question: 'Can I use Helo without turning on my camera?',
    answer:
      'Yes. Switch the format toggle in the chat filter bar to Audio or Text anytime before joining the queue, or mute your camera inside an active video call.',
  },
  {
    id: 'gs-5',
    category: 'Getting Started',
    question: 'What is the minimum age requirement?',
    answer:
      'Helo is strictly for adults 18 and older. Every signup calculates real age from date of birth in accordance with India DPDP Act and international adult safety standards.',
  },
  {
    id: 'sp-1',
    category: 'Safety & Privacy',
    question: 'Why does Helo use ID-free age verification?',
    answer:
      'We verify 18+ eligibility via date of birth checks and active moderation rather than collecting sensitive passport or government ID scans.',
  },
  {
    id: 'sp-2',
    category: 'Safety & Privacy',
    question: 'Are my video and audio calls recorded?',
    answer:
      'No. Video and audio travel peer-to-peer over encrypted WebRTC channels and are never stored on our servers.',
  },
  {
    id: 'sp-3',
    category: 'Safety & Privacy',
    question: 'What happens when I click Report or Block?',
    answer:
      'Blocking ends the call immediately and prevents future matches with that user. Submitting a report sends the session reference and reason directly to our moderation queue for review.',
  },
  {
    id: 'sp-4',
    category: 'Safety & Privacy',
    question: 'How are trust scores calculated?',
    answer:
      'Every member starts with a baseline trust score that rises when partners leave positive feedback and drops following verified safety reports or negative ratings.',
  },
  {
    id: 'sp-5',
    category: 'Safety & Privacy',
    question: 'Can I download or delete my personal data?',
    answer:
      'Yes. Visit Settings anytime to export a JSON archive of your account and stories or permanently delete your profile.',
  },
  {
    id: 'ft-1',
    category: 'Features',
    question: 'How many languages does real-time translation support?',
    answer:
      'Helo supports live text translation across 28+ languages. When enabled, incoming messages from a partner speaking a different language appear translated alongside the original phrasing.',
  },
  {
    id: 'ft-2',
    category: 'Features',
    question: 'What is the difference between the five conversation modes?',
    answer:
      'Just Chat is spontaneous matching; Language Practice pairs across different native languages; Deep Talks surfaces guided icebreakers; Make a Friend adds mutual friend requests; and Speed Round runs a 60-second timer.',
  },
  {
    id: 'ft-3',
    category: 'Features',
    question: 'How do AI icebreakers work?',
    answer:
      'Click the Icebreaker button during a session to generate a fresh, open-ended question tailored to your active mode and shared interests.',
  },
  {
    id: 'ft-4',
    category: 'Features',
    question: 'Can I filter matches by region or gender?',
    answer:
      'Yes. Use the Region and Match dropdowns in the chat toolbar to narrow who you pair with before joining the queue.',
  },
  {
    id: 'ft-5',
    category: 'Features',
    question: 'What happens when the 60-second Speed Round timer hits zero?',
    answer:
      'Both screens smoothly wrap up the round and automatically advance you back into the queue for your next 60-second match.',
  },
  {
    id: 'at-1',
    category: 'Account & Technical',
    question: 'Which browsers work best for WebRTC video?',
    answer:
      'Modern desktop and mobile versions of Chrome, Firefox, Safari, and Edge support peer-to-peer WebRTC calls with zero plugins.',
  },
  {
    id: 'at-2',
    category: 'Account & Technical',
    question: 'Why did my video fail to connect behind a corporate firewall?',
    answer:
      'Strict NAT or corporate firewalls occasionally block peer-to-peer UDP traffic. Helo requests TURN relay credentials before each session and gracefully falls back to text if media ports are blocked.',
  },
  {
    id: 'at-3',
    category: 'Account & Technical',
    question: 'How do I reset a forgotten password?',
    answer:
      'Open the Log in page, select Forgot password, and enter your registered email address to request a reset.',
  },
  {
    id: 'at-4',
    category: 'Account & Technical',
    question: 'How do I unsubscribe from email notifications?',
    answer:
      'You can toggle email notifications off in Settings or visit the Unsubscribe page linked in our site footer.',
  },
  {
    id: 'at-5',
    category: 'Account & Technical',
    question: 'How do I contact technical or safety support?',
    answer:
      'Email support@Helo.com for account or technical help, or safety@Helo.com for urgent moderation inquiries.',
  },
];
