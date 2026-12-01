import { z } from 'zod';
import { LANGUAGES } from '@shared/constants';

export const translateSchema = z.object({
  text: z.string().trim().min(1, 'Text must be between 1 and 2000 characters.').max(2000),
  target_language: z
    .string()
    .refine((v) => LANGUAGES.some((l) => l.code === v), 'Invalid target language.'),
  source_language: z.string().optional(),
});

export const icebreakerSchema = z.object({
  mode: z.string().optional(),
  shared_interests: z.array(z.string()).max(5).optional(),
});
