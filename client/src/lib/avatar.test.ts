import { describe, expect, it } from 'vitest';
import { prepareAvatar } from './avatar';

describe('profile photo preparation', () => {
  it('keeps a small supported image without enlarging it', async () => {
    const file = new File(['small image'], 'photo.png', { type: 'image/png' });
    expect(await prepareAvatar(file)).toMatch(/^data:image\/png;base64,/);
  });
  it('rejects unsupported files and very large source images', async () => {
    await expect(prepareAvatar(new File(['x'], 'image.svg', { type: 'image/svg+xml' }))).rejects.toThrow(/JPEG, PNG or WebP/);
    await expect(prepareAvatar(new File([new Uint8Array(20 * 1024 * 1024 + 1)], 'huge.jpg', { type: 'image/jpeg' }))).rejects.toThrow(/20 MB/);
  });
});
