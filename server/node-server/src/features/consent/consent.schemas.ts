import { z } from 'zod';

export const consentSchema = z.object({
  essential: z.boolean().optional(),
  analytics: z.boolean().optional(),
  translation_memory: z.boolean().optional(),
});

export const unsubscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please provide a valid email address.'),
  reason: z.string().max(200).optional(),
});
