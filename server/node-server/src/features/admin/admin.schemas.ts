import { z } from 'zod';

export const adminLoginSchema = z.object({
  passcode: z.string().trim().min(6, 'Choose an admin passcode of at least 6 characters.'),
});

export const adminClaimSchema = adminLoginSchema;
