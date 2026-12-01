import type { Socket } from 'socket.io';
import type { CallMode, Gender } from '@shared/types';

export interface QueueEntry {
  socket: Socket;
  socketId: string;
  userId: string;
  displayName: string;
  age: number;
  country: string;
  gender: Gender;
  genderFilter: 'everyone' | 'male' | 'female';
  countryFilter: string;
  mode: string;
  callMode: CallMode;
  language: string;
  interests: string[];
  autoTranslate: boolean;
  trustScore: number;
  avatar: string;
  blockedIds: string[];
}

export interface ActiveSession {
  id: string;
  mode: string;
  callMode: CallMode;
  users: QueueEntry[];
  timer?: NodeJS.Timeout;
}

export interface RealtimeStats {
  onlineUsers: number;
  waitingQueue: number;
  activeSessions: number;
}

export interface JoinQueuePayload {
  token?: string;
  displayName?: string;
  country?: string;
  gender?: string;
  genderFilter?: string;
  countryFilter?: string;
  mode?: string;
  callMode?: string;
  language?: string;
  interests?: string[];
  autoTranslate?: boolean;
}
