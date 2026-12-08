import { z } from 'zod';
import { INTERESTS, LANGUAGES } from '@shared/constants';
import { avatarSchema } from '../../lib/avatar';

const emailField = z.string().trim().toLowerCase().email('Please enter a valid email address.');

export const signupSchema = z.object({
  display_name: z.string().trim().min(2, 'Display name must be between 2 and 40 characters.').max(40),
  email: emailField,
  password: z.string().min(8, 'Password must be at least 8 characters long.'),
  dob: z.string().min(4, 'Date of birth is required for age verification.'),
  gender: z.enum(['male', 'female', 'non-binary']).optional(),
  country: z.string().trim().max(60).optional(),
  interests: z
    .array(z.string().refine((v) => INTERESTS.includes(v), 'Unknown interest.'))
    .max(5)
    .optional(),
  language: z
    .string()
    .refine((v) => LANGUAGES.some((l) => l.code === v), 'Unknown language.')
    .optional(),
  avatar: avatarSchema.optional(),
  marketing_consent: z.boolean().optional(),
  age_confirmed: z.boolean().refine((v) => v === true, 'You must confirm you are 18+.'),
  terms_accepted: z.boolean().refine((v) => v === true, 'You must accept the Terms & Safety Policy.'),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Email and password are required.'),
});

export const forgotPasswordSchema = z.object({ email: emailField });

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, 'Reset token is required.'),
  password: z.string().min(8, 'New password must be at least 8 characters long.'),
});
