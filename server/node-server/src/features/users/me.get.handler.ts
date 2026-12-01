import type { Request, Response } from 'express';
import { toUserDTO } from '../users/users.mapper';

export function getMeHandler(req: Request, res: Response): void {
  res.json({ user: toUserDTO(req.user!) });
}
