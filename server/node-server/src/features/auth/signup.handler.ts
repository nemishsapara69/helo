import type { Request, Response } from 'express';
import { z } from 'zod';
import type { signupSchema } from './auth.schemas';
import { registerUser } from './auth.service';
import { beginEmailVerification } from './verification.handlers';

export async function signupHandler(req: Request, res: Response): Promise<void> {
  const body = req.body as z.infer<typeof signupSchema>;
  const user = await registerUser(body);
  res.status(202).json(await beginEmailVerification(user));
}
