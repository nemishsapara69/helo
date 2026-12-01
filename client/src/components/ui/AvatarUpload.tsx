'use client';

import type { ChangeEvent } from 'react';
import { PersonAvatar } from './Avatar';

interface AvatarUploadProps {
  id: string;
  name: string;
  src: string;
  buttonLabel: string;
  hint?: string;
  onAvatar: (dataUrl: string) => void;
  onError: (message: string) => void;
}

export function AvatarUpload({
  id,
  name,
  src,
  buttonLabel,
  hint = 'PNG or JPG up to 200 KB',
  onAvatar,
  onError,
}: AvatarUploadProps) {
  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      onError('Avatar image must be under 200 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex items-center gap-4">
      <PersonAvatar name={name} src={src} size="lg" />
      <div>
        <label
          htmlFor={id}
          className="inline-block rounded-lg border border-neutral-300 dark:border-white/15 px-3 py-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-white/5 cursor-pointer"
        >
          {buttonLabel}
        </label>
        <input id={id} type="file" accept="image/*" onChange={handleFile} className="hidden" />
        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{hint}</p>
      </div>
    </div>
  );
}
