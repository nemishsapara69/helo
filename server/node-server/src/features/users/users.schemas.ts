import { z } from 'zod';
import { CONVERSATION_MODES, INTERESTS, LANGUAGES } from '@shared/constants';
import { avatarSchema } from '../../lib/avatar';

export const updateMeSchema = z.object({
  display_name: z.string().trim().min(2).max(40).optional(),
  gender: z.enum(['male', 'female', 'non-binary']).optional(),
  country: z.string().trim().min(1).max(60).optional(),
  bio: z.string().max(280).optional(),
  avatar: avatarSchema.optional(),
  interests: z
    .array(z.string().refine((v) => INTERESTS.includes(v), 'Unknown interest.'))
    .max(5)
    .optional(),
  language: z.string().refine((v) => LANGUAGES.some((l) => l.code === v)).optional(),
  auto_translate: z.boolean().optional(),
  default_mode: z.string().refine((v) => CONVERSATION_MODES.some((m) => m.id === v)).optional(),
  notifications: z.object({ email: z.boolean(), push: z.boolean() }).optional(),
});
