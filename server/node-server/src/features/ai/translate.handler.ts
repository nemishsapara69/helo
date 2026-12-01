import type { Request, Response } from 'express';
import { translateText } from './ai.service';

export async function translateHandler(req: Request, res: Response): Promise<void> {
  const { text, target_language, source_language } = req.body as {
    text: string;
    target_language: string;
    source_language?: string;
  };
  const result = await translateText(text, target_language, source_language);
  res.json(result);
}
