import { z } from 'zod';
import { isSafeMediaUrl } from './media';

const MAX_AVATAR_TEXT_BYTES = 200 * 1024;

export function isValidAvatar(value: string): boolean {
  if (Buffer.byteLength(value, 'utf8') > MAX_AVATAR_TEXT_BYTES) return false;
  if (!value || !value.startsWith('data:')) return isSafeMediaUrl(value);
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return false;
  const bytes = Buffer.from(match[2]!, 'base64');
  if (bytes.toString('base64') !== match[2]) return false;
  if (match[1] === 'jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (match[1] === 'png') return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
}

export const avatarSchema = z.string().refine(isValidAvatar, 'Profile image must be a valid JPEG, PNG or WebP up to 200 KB.');
