'use client';
import { useState } from 'react';

export function EmailVerification({ email, busy, onSubmit, onResend }: { email: string; busy: boolean; onSubmit: (code: string) => void; onResend: () => void }) {
  const [code, setCode] = useState('');
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(code); }} className="space-y-5">
      <div><h1 className="font-display text-3xl font-bold text-ink">Check your email</h1>
        <p className="mt-2 text-muted">Enter the six-digit code sent to {email}.</p></div>
      <div><label htmlFor="verification-code" className="block text-sm font-medium text-ink mb-1">Verification code</label>
        <input id="verification-code" className="ui-field w-full" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required maxLength={6} value={code} onChange={(event) => setCode(event.target.value)} /></div>
      <button type="submit" disabled={busy} className="ui-primary w-full">{busy ? 'Please wait…' : 'Verify email'}</button>
      <button type="button" disabled={busy} onClick={onResend} className="text-sm text-accent underline">Resend code</button>
    </form>
  );
}
