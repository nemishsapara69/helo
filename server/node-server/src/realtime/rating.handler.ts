import type { Socket } from 'socket.io';
import { adjustTrustScore } from '../features/users/users.repo.writes';

export function registerRatingHandler(socket: Socket): void {
  socket.on('rate-partner', async (data: { userId?: string; rating?: 'up' | 'down' }) => {
    if (!data?.userId || data.userId.startsWith('guest-')) return;
    if (data.rating === 'up') await adjustTrustScore(data.userId, 1);
    if (data.rating === 'down') await adjustTrustScore(data.userId, -3);
  });
}
