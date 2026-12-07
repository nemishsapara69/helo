import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiRequest, type UserProfile } from '@/lib/api';
import { useAuth } from '@/features/auth/context/AuthContext';
import { useEmailVerification } from './useEmailVerification';

export type AuthTab = 'login' | 'signup' | 'forgot' | 'verify';
type AuthResult = { accessToken: string; user: UserProfile } | { verificationToken: string; email: string };

export function useAuthForms() {
  const { setSession } = useAuth();
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get('next');
  const from = next === '/' || next === '/chat' || next?.startsWith('/chat?') || next === '/settings' || next?.startsWith('/settings?')
    ? next : '/chat';

  const startTab = search.get('tab') === 'signup' ? 'signup' : 'login';
  const [tab, setTab] = useState<AuthTab>(startTab);
  useEffect(() => setTab(startTab), [startTab]);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [displayName, setDisplayName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'non-binary'>('non-binary');
  const [country, setCountry] = useState('United States');
  const [interests, setInterests] = useState<string[]>(['Music', 'Travel']);
  const [language, setLanguage] = useState('en');
  const [avatarData, setAvatarData] = useState('');
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);

  const [forgotEmail, setForgotEmail] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const verification = useEmailVerification({
    setSubmitting, setError, setNotice,
    onSuccess: (token, user) => { setSession(token, user); router.replace(from); },
  });

  const completeAuth = (result: AuthResult) => {
    if ('verificationToken' in result) {
      verification.begin(result);
      setTab('verify');
      return;
    }
    setSession(result.accessToken, result.user);
    router.replace(from);
  };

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
        setAvatarData(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiRequest<AuthResult>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      completeAuth(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to log in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiRequest<AuthResult>('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          display_name: displayName,
          email: signupEmail,
          password: signupPassword,
          dob,
          gender,
          country,
          interests,
          language,
          avatar: avatarData,
          age_confirmed: ageConfirmed,
          terms_accepted: termsAccepted,
          marketing_consent: marketingConsent,
        }),
      });
      completeAuth(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: forgotEmail }),
      });
      setNotice(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset request.');
    } finally {
      setSubmitting(false);
    }
  };

  return {
    tab,
    setTab,
    from,
    loginEmail,
    setLoginEmail,
    loginPassword,
    setLoginPassword,
    displayName,
    setDisplayName,
    signupEmail,
    setSignupEmail,
    signupPassword,
    setSignupPassword,
    dob,
    setDob,
    gender,
    setGender,
    country,
    setCountry,
    interests,
    language,
    setLanguage,
    avatarData,
    ageConfirmed,
    setAgeConfirmed,
    termsAccepted,
    setTermsAccepted,
    marketingConsent,
    setMarketingConsent,
    forgotEmail,
    setForgotEmail,
    submitting,
    error,
    notice,
    setError,
    setNotice,
    toggleInterest,
    handleAvatarUpload,
    handleLogin,
    handleSignup,
    handleForgot,
    verificationEmail: verification.email,
    handleVerify: verification.handleVerify,
    handleResend: verification.handleResend,
  };
}

export type AuthForms = ReturnType<typeof useAuthForms>;
