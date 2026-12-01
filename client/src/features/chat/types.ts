export type ChatState = 'idle' | 'searching' | 'matched' | 'connected' | 'disconnected';
export type CallMode = 'video' | 'audio' | 'text';

export interface PartnerInfo {
  id: string;
  display_name: string;
  age: number;
  country: string;
  language: string;
  trust_score: number;
  interests: string[];
  avatar?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'partner' | 'system';
  senderName?: string;
  text: string;
  translatedText?: string;
  translatedTo?: string;
  timestamp: string;
}
