import type { Request, Response } from 'express';
import { z } from 'zod';
import type { signupSchema } from './auth.schemas';
import { setRefreshCookie } from '../../lib/cookies';
import { issueSession, registerUser } from './auth.service';
import { toUserDTO } from '../users/users.mapper';

export async function signupHandler(req: Request, res: Response): Promise<void> {
  const body = req.body as z.infer<typeof signupSchema>;
  const user = await registerUser(body);
  const { accessToken, refreshToken } = issueSession(user.id);
  setRefreshCookie(res, refreshToken);
  res.status(201).json({ accessToken, user: toUserDTO(user) });
}
