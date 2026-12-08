import { describe, expect, it } from 'vitest';
import { signupSchema } from '../../src/features/auth/auth.schemas';
import { updateMeSchema } from '../../src/features/users/users.schemas';

const jpeg = (size: number) => `data:image/jpeg;base64,${Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(size - 3)]).toString('base64')}`;
const signup = { display_name: 'Test User', email: 'test@example.com', password: 'password123', dob: '1990-01-01', age_confirmed: true, terms_accepted: true };

describe('profile photo validation', () => {
  it('accepts photos whose encoded database value is within 200 KiB', () => {
    expect(signupSchema.safeParse({ ...signup, avatar: jpeg(150 * 1024 - 32) }).success).toBe(true);
    expect(updateMeSchema.safeParse({ avatar: jpeg(150 * 1024 - 32) }).success).toBe(true);
  });
  it('rejects oversized and invalid image data at both endpoints', () => {
    for (const avatar of [jpeg(150 * 1024), 'data:image/svg+xml;base64,PHN2Zz4=', 'data:image/jpeg;base64,bm90IGFuIGltYWdl']) {
      expect(signupSchema.safeParse({ ...signup, avatar }).success).toBe(false);
      expect(updateMeSchema.safeParse({ avatar }).success).toBe(false);
    }
  });
});
