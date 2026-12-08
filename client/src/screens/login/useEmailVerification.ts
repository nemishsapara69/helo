import { useState, type Dispatch, type SetStateAction } from 'react';
import { apiRequest, type UserProfile } from '@/lib/api';

type Controls = {
  onSuccess: (token: string, user: UserProfile) => void;
  setSubmitting: Dispatch<SetStateAction<boolean>>;
  setError: Dispatch<SetStateAction<string | null>>;
  setNotice: Dispatch<SetStateAction<string | null>>;
};

export function useEmailVerification({ onSuccess, setSubmitting, setError, setNotice }: Controls) {
  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');

  const begin = (value: { verificationToken: string; email: string }) => {
    setToken(value.verificationToken);
    setEmail(value.email);
  };
  const handleVerify = async (code: string) => {
    setSubmitting(true); setError(null); setNotice(null);
    try {
      const result = await apiRequest<{ accessToken: string; user: UserProfile }>('/api/auth/verify-email', {
        method: 'POST', body: JSON.stringify({ verificationToken: token, code }),
      });
      onSuccess(result.accessToken, result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify email.');
    } finally { setSubmitting(false); }
  };
  const handleResend = async () => {
    setSubmitting(true); setError(null); setNotice(null);
    try {
      const result = await apiRequest<{ verificationToken: string }>('/api/auth/resend-verification', {
        method: 'POST', body: JSON.stringify({ verificationToken: token }),
      });
      setToken(result.verificationToken);
      setNotice('A new code has been sent.');
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to resend code.');
      return false;
    } finally { setSubmitting(false); }
  };
  return { email, begin, handleVerify, handleResend };
}
