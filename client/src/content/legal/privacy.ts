import type { LegalSection } from './types';

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    title: '1. What we collect',
    blocks: [
      {
        type: 'list',
        items: [
          [
            { text: 'Account data:', strong: true },
            {
              text: ' display name, email, date of birth (age verification), gender, country, interests, language.',
            },
          ],
          [
            { text: 'Optional media:', strong: true },
            { text: ' avatar image, story images you upload.' },
          ],
          [
            { text: 'Session data:', strong: true },
            { text: ' chat messages are relayed in real time and not stored after delivery.' },
          ],
          [
            { text: 'Consent logs:', strong: true },
            { text: ' cookie and analytics preferences you choose.' },
          ],
          [
            { text: 'Diagnostics:', strong: true },
            {
              text: ' if you opt in, connection quality metrics are used to improve call reliability.',
            },
          ],
        ],
      },
    ],
  },
  {
    title: '2. How we use it',
    blocks: [
      {
        type: 'p',
        parts: [
          {
            text: 'Your profile powers matchmaking (interests, language, country filter), translation defaults, and your public profile page. Your email is only used for account login and (with your consent) product updates you can ',
          },
          { text: 'unsubscribe', to: '/unsubscribe' },
          { text: ' from at any time.' },
        ],
      },
    ],
  },
  {
    title: '3. Translation and AI',
    blocks: [
      {
        type: 'p',
        parts: [
          {
            text: 'When auto-translate is enabled, message text is sent to Google Gemini for translation. Text is processed in transit and not retained by Helo beyond the conversation.',
          },
        ],
      },
    ],
  },
  {
    title: '4. Your rights (DPDP Act / GDPR)',
    blocks: [
      {
        type: 'list',
        items: [
          [{ text: 'Export:', strong: true }, { text: ' download all your data from Settings.' }],
          [{ text: 'Correction:', strong: true }, { text: ' edit profile fields in Settings.' }],
          [
            { text: 'Erasure:', strong: true },
            { text: ' permanently delete your account and data from Settings.' },
          ],
          [
            { text: 'Withdraw consent:', strong: true },
            { text: ' marketing consent can be toggled off anytime.' },
          ],
        ],
      },
    ],
  },
  {
    title: '5. Cookies',
    blocks: [
      {
        type: 'p',
        parts: [
          {
            text: 'A single HttpOnly session cookie keeps you logged in. Optional analytics cookies are only set with your explicit consent via the cookie banner.',
          },
        ],
      },
    ],
  },
  {
    title: '6. Data security',
    blocks: [
      {
        type: 'p',
        parts: [
          {
            text: 'Passwords are stored as scrypt salted hashes. Session tokens are signed and expire. We never ask for government ID uploads.',
          },
        ],
      },
    ],
  },
  {
    title: '7. Children',
    blocks: [
      {
        type: 'p',
        parts: [
          {
            text: 'Helo is strictly 18+. We do not knowingly process data of minors and remove such accounts on discovery.',
          },
        ],
      },
    ],
  },
];
