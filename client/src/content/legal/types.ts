export interface LegalPart {
  text: string;
  to?: string;
  strong?: boolean;
}

export type LegalBlock =
  | { type: 'p'; parts: LegalPart[] }
  | { type: 'list'; items: LegalPart[][] };

export interface LegalSection {
  title: string;
  blocks: LegalBlock[];
}

export const LEGAL_UPDATED = 'Last updated: November 2026';
