import type { LegalSection } from './types';

export const TERMS_SECTIONS: LegalSection[] = [
  {
    title: '1. Eligibility',
    blocks: [
      {
        type: 'p',
        parts: [
          {
            text: 'Helo is an adults-only (18+) service. By creating an account you confirm you are at least 18 years old. Accounts found belonging to users under 18 are removed immediately. Date of birth is collected at signup for age verification in line with applicable digital protection rules, including the India DPDP Act.',
          },
        ],
      },
    ],
  },
  {
    title: '2. Acceptable use',
    blocks: [
      { type: 'p', parts: [{ text: 'You agree NOT to:' }] },
      {
        type: 'list',
        items: [
          [{ text: 'Share nudity, sexual content, or conduct sexual harassment.' }],
          [{ text: 'Harass, threaten, defame, or promote hate speech against any person or group.' }],
          [{ text: 'Spam, advertise, phish, or solicit other users.' }],
          [{ text: 'Impersonate another person or misrepresent your age or identity.' }],
          [{ text: 'Record other participants without their explicit consent.' }],
          [{ text: 'Use the service from jurisdictions where it is unlawful.' }],
        ],
      },
    ],
  },
  {
    title: '3. Reporting and enforcement',
    blocks: [
      {
        type: 'p',
        parts: [
          {
            text: 'Every chat session includes a report button. Reports are reviewed by our moderation team. Violating these terms can result in warnings, temporary suspensions, or a permanent ban. Illegal activity may be referred to the relevant authorities.',
          },
        ],
      },
    ],
  },
  {
    title: '4. Account termination',
    blocks: [
      {
        type: 'p',
        parts: [
          { text: 'You may delete your account at any time from ' },
          { text: 'Settings', to: '/settings' },
          {
            text: '. Your profile, stories, and matching preferences are removed along with the account.',
          },
        ],
      },
    ],
  },
  {
    title: '5. Service availability',
    blocks: [
      {
        type: 'p',
        parts: [
          {
            text: 'Helo is provided on an "as is" basis. We do not guarantee uninterrupted matching, translation accuracy, or peer-to-peer connection success in all network conditions. Features may change or be discontinued.',
          },
        ],
      },
    ],
  },
  {
    title: '6. Limitation of liability',
    blocks: [
      {
        type: 'p',
        parts: [
          {
            text: 'To the maximum extent permitted by law, Helo and its operators are not liable for indirect or consequential damages arising from your use of the service.',
          },
        ],
      },
    ],
  },
  {
    title: '7. Contact',
    blocks: [
      {
        type: 'p',
        parts: [
          { text: 'Questions about these terms? Reach the team via the ' },
          { text: 'FAQ page', to: '/faq' },
          { text: '.' },
        ],
      },
    ],
  },
];
