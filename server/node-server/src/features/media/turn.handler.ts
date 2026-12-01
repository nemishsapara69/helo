import type { Request, Response } from 'express';
import type { IceServerConfig } from '@shared/types';
import { env } from '../../config/env';

export function turnCredentialsHandler(_req: Request, res: Response): void {
  const iceServers: IceServerConfig[] = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ];
  if (env.TURN_URL && env.TURN_USERNAME && env.TURN_CREDENTIAL) {
    iceServers.push({
      urls: env.TURN_URL,
      username: env.TURN_USERNAME,
      credential: env.TURN_CREDENTIAL,
    });
  }
  res.json({ iceServers });
}
