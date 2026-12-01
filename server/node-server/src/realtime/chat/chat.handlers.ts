import crypto from 'node:crypto';
import type { Server, Socket } from 'socket.io';
import { generateIcebreaker } from '../../features/ai/ai.service';
import { translateText } from '../../features/ai/ai.service';
import { logger } from '../../lib/logger';
import { getSession, getSessionIdForSocket } from '../session/session.store';
import { persistMessage } from '../persistence';

const MAX_MESSAGE_LENGTH = 2000;

export function registerChatHandlers(io: Server, socket: Socket): void {
  socket.on('typing', (data: { isTyping?: boolean }) => {
    const sessionId = getSessionIdForSocket(socket.id);
    if (!sessionId) return;
    socket.to(sessionId).emit('typing', { isTyping: Boolean(data?.isTyping) });
  });

  socket.on('send-message', async (data: { text?: string }) => {
    const sessionId = getSessionIdForSocket(socket.id);
    if (!sessionId) return;
    const session = getSession(sessionId);
    if (!session) return;

    const text = typeof data?.text === 'string' ? data.text.trim() : '';
    if (!text || text.length > MAX_MESSAGE_LENGTH) return;

    const sender = session.users.find((u) => u.socketId === socket.id);
    const receiver = session.users.find((u) => u.socketId !== socket.id);
    if (!sender || !receiver) return;

    const id = `msg-${crypto.randomUUID()}`;
    const timestamp = new Date().toISOString();
    let translatedText: string | undefined;
    let translatedTo: string | undefined;

    if (receiver.autoTranslate && sender.language !== receiver.language) {
      try {
        const result = await translateText(text, receiver.language, sender.language);
        translatedText = result.translatedText;
        translatedTo = receiver.language;
      } catch (error) {
        logger.warn('auto-translate failed', { error: (error as Error).message });
      }
    }

    sender.socket.emit('receive-message', {
      id,
      sender: 'me',
      senderName: sender.displayName,
      text,
      timestamp,
    });
    receiver.socket.emit('receive-message', {
      id,
      sender: 'partner',
      senderName: sender.displayName,
      text,
      translatedText,
      translatedTo,
      timestamp,
    });

    persistMessage({ sessionId, senderId: sender.userId, body: text, translatedBody: translatedText });
  });

  socket.on('get-icebreaker', async () => {
    const sessionId = getSessionIdForSocket(socket.id);
    const session = sessionId ? getSession(sessionId) : undefined;
    if (!sessionId || !session) return;

    const [first, second] = session.users;
    const shared = first && second ? first.interests.filter((i) => second.interests.includes(i)) : [];
    try {
      const text = await generateIcebreaker(session.mode, shared);
      io.to(sessionId).emit('icebreaker', { text });
    } catch (error) {
      socket.emit('icebreaker-error', {
        error: (error as Error).message || 'Unable to generate icebreaker right now.',
      });
    }
  });
}
