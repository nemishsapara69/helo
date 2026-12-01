import type { Request, Response } from 'express';
import { notFound } from '../../lib/http-error';
import { findPublicProfile } from './users.repo';
import { toPublicProfile } from './users.mapper';

export async function publicProfileHandler(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug ?? '').toLowerCase();
  const user = await findPublicProfile(slug);
  if (!user) throw notFound('Profile not found.');
  res.json({ profile: toPublicProfile(user) });
}
