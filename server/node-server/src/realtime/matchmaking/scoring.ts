import type { QueueEntry } from '../types';

/**
 * Shared interests weigh most; language practice rewards differing languages;
 * matching call modes and trust scores break ties.
 */
export function scorePair(a: QueueEntry, b: QueueEntry): number {
  const shared = a.interests.filter((i) => b.interests.includes(i)).length;
  const languageBonus = a.mode === 'language_practice' && a.language !== b.language ? 3 : 0;
  const callModeBonus = a.callMode === b.callMode ? 2 : 0;
  const averageTrust = (a.trustScore + b.trustScore) / 2;
  const trustBonus = averageTrust >= 90 ? 2 : averageTrust >= 75 ? 1 : 0;
  return shared * 2 + languageBonus + callModeBonus + trustBonus;
}

export function negotiateCallMode(a: QueueEntry, b: QueueEntry): QueueEntry['callMode'] {
  if (a.callMode === 'text' || b.callMode === 'text') return 'text';
  if (a.callMode === 'audio' || b.callMode === 'audio') return 'audio';
  return 'video';
}
