import type { QueueEntry } from '../types';
import { areCompatible } from './compatibility';
import { scorePair } from './scoring';

const queue: QueueEntry[] = [];

export function addToQueue(entry: QueueEntry): void {
  queue.push(entry);
}

export function removeFromQueue(socketId: string): void {
  const index = queue.findIndex((q) => q.socketId === socketId);
  if (index !== -1) queue.splice(index, 1);
}

export function queueLength(): number {
  return queue.length;
}

export function queuePosition(socketId: string): number {
  return queue.findIndex((q) => q.socketId === socketId) + 1;
}

export interface MatchCandidate {
  entry: QueueEntry;
  score: number;
}

/** Picks the highest-scoring compatible waiter. */
export function findBestMatch(candidate: QueueEntry): MatchCandidate | null {
  let best: MatchCandidate | null = null;
  let bestIndex = -1;

  for (let index = 0; index < queue.length; index += 1) {
    const waiting = queue[index]!;
    if (!areCompatible(candidate, waiting)) continue;
    const score = scorePair(candidate, waiting);
    if (!best || score > best.score) {
      best = { entry: waiting, score };
      bestIndex = index;
    }
  }

  if (!best) return null;
  queue.splice(bestIndex, 1);
  return best;
}

export function resetQueue(): void {
  queue.length = 0;
}
