import { Router } from 'express';
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
} from './auth.schemas';
import { asyncHandler } from '../../lib/async-handler';
import { validateBody } from '../../middleware/validate';
import { rateLimit } from '../../middleware/rate-limit';
import { signupHandler } from './signup.handler';
import { loginHandler } from './login.handler';
import { refreshHandler } from './refresh.handler';
import { logoutHandler } from './logout.handler';
import { forgotPasswordHandler } from './forgot-password.handler';
import { resetPasswordHandler } from './reset-password.handler';
import { resendVerificationHandler, verifyEmailHandler } from './verification.handlers';
import { z } from 'zod';

const signupLimit = rateLimit({ windowMs: 60 * 60_000, max: 10 });
const loginLimit = rateLimit({ windowMs: 15 * 60_000, max: 20 });
const resetLimit = rateLimit({ windowMs: 60 * 60_000, max: 8 });

export const authRouter = Router();

authRouter.post('/signup', signupLimit, validateBody(signupSchema), asyncHandler(signupHandler));
authRouter.post('/login', loginLimit, validateBody(loginSchema), asyncHandler(loginHandler));
authRouter.post('/verify-email', loginLimit, validateBody(z.object({ verificationToken: z.string().min(1), code: z.string().regex(/^\d{6}$/) })), asyncHandler(verifyEmailHandler));
authRouter.post('/resend-verification', loginLimit, validateBody(z.object({ verificationToken: z.string().min(1) })), asyncHandler(resendVerificationHandler));
authRouter.post('/refresh', asyncHandler(refreshHandler));
authRouter.post('/logout', logoutHandler);
authRouter.post(
  '/forgot-password',
  resetLimit,
  validateBody(forgotPasswordSchema),
  asyncHandler(forgotPasswordHandler)
);
authRouter.post(
  '/reset-password',
  resetLimit,
  validateBody(resetPasswordSchema),
  asyncHandler(resetPasswordHandler)
);
