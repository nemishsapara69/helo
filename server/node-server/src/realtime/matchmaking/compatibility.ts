import type { QueueEntry } from '../types';

export function areCompatible(a: QueueEntry, b: QueueEntry): boolean {
  if (a.socketId === b.socketId || a.userId === b.userId) return false;
  if (a.mode !== b.mode) return false;
  if (a.genderFilter !== 'everyone' && b.gender !== a.genderFilter) return false;
  if (b.genderFilter !== 'everyone' && a.gender !== b.genderFilter) return false;
  if (a.countryFilter !== 'Anywhere' && b.country !== a.countryFilter) return false;
  if (b.countryFilter !== 'Anywhere' && a.country !== b.countryFilter) return false;
  if (a.blockedIds.includes(b.userId) || b.blockedIds.includes(a.userId)) return false;
  return true;
}
