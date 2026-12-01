import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { apiRequest, type StoryItem, type UserProfile } from '@/lib/api';

interface UseStoryCreatorArgs {
  user: UserProfile | null;
  onCreated: (story: StoryItem) => void;
}

export function useStoryCreator({ user, onCreated }: UseStoryCreatorArgs) {
  const [authorName, setAuthorName] = useState(user?.display_name || '');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('Friendship');
  const [location, setLocation] = useState(user?.country || '');
  const [privacy, setPrivacy] = useState<'public' | 'community'>('public');
  const [mediaUrl, setMediaUrl] = useState('/src/assets/images/story_friendship_1795686520171.jpg');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.display_name && !authorName) {
      setAuthorName(user.display_name);
    }
  }, [user, authorName]);

  const handleMediaFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 250 * 1024) {
      setFormError('Image must be under 250 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMediaUrl(reader.result);
        setFormError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateStory = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const res = await apiRequest<{ story: StoryItem }>('/api/stories', {
        method: 'POST',
        body: JSON.stringify({
          author_name: authorName || user?.display_name || 'Community Member',
          category,
          title,
          caption,
          media_url: mediaUrl,
          privacy,
          location: location || 'Global',
        }),
      });
      onCreated(res.story);
      setTitle('');
      setCaption('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to publish story.');
    } finally {
      setSaving(false);
    }
  };

  return {
    authorName,
    setAuthorName,
    title,
    setTitle,
    caption,
    setCaption,
    category,
    setCategory,
    location,
    setLocation,
    privacy,
    setPrivacy,
    mediaUrl,
    saving,
    formError,
    handleMediaFile,
    handleCreateStory,
  };
}

export type StoryCreator = ReturnType<typeof useStoryCreator>;
