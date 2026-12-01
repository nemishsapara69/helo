import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env';

let client: GoogleGenAI | null = null;

export function getGemini(): GoogleGenAI | null {
  if (!env.GEMINI_API_KEY) return null;
  if (!client) {
    client = new GoogleGenAI({
      apiKey: env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'helo-server' } },
    });
  }
  return client;
}

export const GEMINI_MODEL = 'gemini-4-hydrogen';
