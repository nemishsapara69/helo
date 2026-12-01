import type { Request, Response } from 'express';
import { updateProfile } from './users.repo.writes';
import { buildProfilePatch } from './users.service';
import { toUserDTO } from './users.mapper';

export async function patchMeHandler(req: Request, res: Response): Promise<void> {
  const patch = buildProfilePatch(req.body ?? {});
  const updated = await updateProfile(req.user!.id, patch);
  res.json({ user: toUserDTO(updated) });
}
