import { z } from 'zod';

export const createStorySchema = z.object({
  title: z.string().trim().min(3, 'Story headline must be between 3 and 120 characters.').max(120),
  caption: z.string().trim().min(5, 'Story text must be between 5 and 500 characters.').max(500),
  category: z.string().trim().max(24).optional(),
  media_url: z.string().trim().optional(),
  privacy: z.enum(['public', 'community']).optional(),
  location: z.string().trim().max(48).optional(),
});
