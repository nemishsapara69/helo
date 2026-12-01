import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest, type UserProfile } from '@/lib/api';
import { useAuth } from '@/features/auth/context/AuthContext';

export function useSettingsForm() {
  const { user, loading, setSession, logout } = useAuth();
  const router = useRouter();

  const [displayName, setDisplayName] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'non-binary'>('non-binary');
  const [country, setCountry] = useState('United States');
  const [age, setAge] = useState(22);
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [language, setLanguage] = useState('en');
  const [autoTranslate, setAutoTranslate] = useState(true);
  const [defaultMode, setDefaultMode] = useState('just_chat');
  const [emailNotif, setEmailNotif] = useState(true);
  const [pushNotif, setPushNotif] = useState(false);

  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.display_name);
    setGender(user.gender);
    setCountry(user.country);
    setAge(user.age);
    setBio(user.bio || '');
    setAvatar(user.avatar || '');
    setInterests(user.interests || []);
    setLanguage(user.language || 'en');
    setAutoTranslate(user.auto_translate);
    setDefaultMode(user.default_mode || 'just_chat');
    setEmailNotif(user.notifications?.email ?? true);
    setPushNotif(user.notifications?.push ?? false);
  }, [user]);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item)
        ? prev.filter((x) => x !== item)
        : prev.length < 5
          ? [...prev, item]
          : prev
    );
  };

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      setError('Avatar image must be under 200 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    setError(null);
    try {
      const res = await apiRequest<{ user: UserProfile }>('/api/users/me', {
        method: 'PATCH',
        body: JSON.stringify({
          display_name: displayName,
          gender,
          country,
          bio,
          avatar,
          interests,
          language,
          auto_translate: autoTranslate,
          default_mode: defaultMode,
          notifications: { email: emailNotif, push: pushNotif },
        }),
      });
      const refreshRes = await apiRequest<{ accessToken: string; user: UserProfile }>(
        '/api/auth/refresh',
        { method: 'POST' }
      );
      setSession(refreshRes.accessToken, res.user);
      setStatus('Settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = async () => {
    try {
      const data = await apiRequest('/api/users/me/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `helo-data-${user?.slug || 'account'}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to export data.');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await apiRequest('/api/users/me/delete', { method: 'POST' });
      await logout();
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete account.');
    }
  };

  return {
    user,
    loading,
    displayName,
    setDisplayName,
    gender,
    setGender,
    country,
    setCountry,
    age,
    bio,
    setBio,
    avatar,
    interests,
    language,
    setLanguage,
    autoTranslate,
    setAutoTranslate,
    defaultMode,
    setDefaultMode,
    emailNotif,
    setEmailNotif,
    pushNotif,
    setPushNotif,
    saving,
    status,
    error,
    confirmDelete,
    setConfirmDelete,
    toggleInterest,
    handleAvatarUpload,
    handleSave,
    handleExportData,
    handleDeleteAccount,
  };
}

export type SettingsForm = ReturnType<typeof useSettingsForm>;
