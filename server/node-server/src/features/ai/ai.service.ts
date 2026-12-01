import { ThinkingLevel, Type } from '@google/genai';
import { CONVERSATION_MODES, LANGUAGES } from '@shared/constants';
import { unavailable } from '../../lib/http-error';
import { GEMINI_MODEL, getGemini } from './gemini.client';

export interface TranslationResult {
  translatedText: string;
  detectedSource: string;
}

export async function translateText(
  text: string,
  targetLanguageCode: string,
  sourceLanguageCode?: string
): Promise<TranslationResult> {
  const ai = getGemini();
  if (!ai) throw unavailable('GEMINI_API_KEY is not configured in server secrets.');

  const target = LANGUAGES.find((l) => l.code === targetLanguageCode)?.name ?? targetLanguageCode;
  const source = sourceLanguageCode
    ? LANGUAGES.find((l) => l.code === sourceLanguageCode)?.name ?? sourceLanguageCode
    : 'auto-detect';

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: `Translate the following conversational message into ${target} (source hint: ${source}). Preserve natural tone, idioms, and brevity.\n\nMessage:\n${text}`,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          translatedText: { type: Type.STRING, description: 'Natural translation in the target language.' },
          detectedSource: { type: Type.STRING, description: 'Detected source language name.' },
        },
        required: ['translatedText', 'detectedSource'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as Partial<TranslationResult>;
  if (!parsed.translatedText) throw unavailable('Translation returned empty content.');
  return { translatedText: parsed.translatedText, detectedSource: parsed.detectedSource ?? source };
}

export async function generateIcebreaker(mode: string, sharedInterests: string[]): Promise<string> {
  const ai = getGemini();
  if (!ai) throw unavailable('GEMINI_API_KEY is not configured in server secrets.');

  const modeLabel = CONVERSATION_MODES.find((m) => m.id === mode)?.title ?? 'Just Chat';
  const interests =
    sharedInterests.length > 0
      ? `Shared interests between both people: ${sharedInterests.join(', ')}.`
      : 'They have not listed overlapping interests yet.';

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: `Generate one warm, natural, open-ended 1-sentence conversation starter for two adults meeting on a 1-on-1 video/text chat app in "${modeLabel}" mode. ${interests} Avoid cliches and keep it under 22 words.`,
    config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } },
  });

  const text = (response.text ?? '').trim().replace(/^["']|["']$/g, '');
  if (!text) throw unavailable('Failed to generate icebreaker.');
  return text;
}
