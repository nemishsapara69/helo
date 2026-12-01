'use client';

import Link from 'next/link';

import { LEGAL_UPDATED, type LegalBlock, type LegalPart, type LegalSection } from '@/content/legal';

const LINK_CLASS = 'text-blue-700 dark:text-blue-400 underline';
const STRONG_CLASS = 'text-neutral-900 dark:text-white';

function Part({ part }: { part: LegalPart }) {
  if (part.to) {
    return (
      <Link href={part.to} className={LINK_CLASS}>
        {part.text}
      </Link>
    );
  }
  if (part.strong) return <strong className={STRONG_CLASS}>{part.text}</strong>;
  return <>{part.text}</>;
}

function Block({ block }: { block: LegalBlock }) {
  if (block.type === 'list') {
    return (
      <ul className="mt-2 list-disc pl-6 space-y-1">
        {block.items.map((item, index) => (
          <li key={index}>
            {item.map((part, partIndex) => (
              <Part key={partIndex} part={part} />
            ))}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <p className="mt-2">
      {block.parts.map((part, index) => (
        <Part key={index} part={part} />
      ))}
    </p>
  );
}

interface LegalDocumentProps {
  title: string;
  sections: LegalSection[];
}

export function LegalDocument({ title, sections }: LegalDocumentProps) {
  return (
    <main className="flex-1 mx-auto w-full max-w-3xl px-4 sm:px-6 py-12">
      <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
        {title}
      </h1>
      <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">{LEGAL_UPDATED}</p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-display text-lg font-bold text-neutral-950 dark:text-white">
              {section.title}
            </h2>
            {section.blocks.map((block, index) => (
              <Block key={index} block={block} />
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
