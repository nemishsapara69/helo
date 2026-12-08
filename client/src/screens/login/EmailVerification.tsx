'use client';
import { useEffect, useState } from 'react';

type Props = {
  email: string;
  busy: boolean;
  onSubmit: (code: string) => void;
  onResend: () => boolean | void | Promise<boolean | void>;
};

export function EmailVerification({ email, busy, onSubmit, onResend }: Props) {
  const [code, setCode] = useState('');
  const [focused, setFocused] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [resendAt, setResendAt] = useState(() => Date.now() + 60_000);
  const remaining = Math.max(0, Math.ceil((resendAt - now) / 1000));
  useEffect(() => {
    if (!remaining) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [remaining > 0]);

  const resend = async () => {
    if (await onResend() !== false) {
      const time = Date.now();
      setNow(time);
      setResendAt(time + 60_000);
    }
  };

  return (
    <form onSubmit={(event) => { event.preventDefault(); if (code.length === 6 && !busy) onSubmit(code); }} className="space-y-6">
      <div><h1 className="font-display text-3xl font-bold text-ink">Verify your email</h1>
        <p className="mt-2 text-muted">We sent a verification code to <strong className="break-all text-ink">{email}</strong>.</p></div>
      <div>
        <label htmlFor="verification-code" className="mb-2 block text-sm font-medium text-ink">Verification code</label>
        <div className="relative">
          <div aria-hidden="true" className="grid grid-cols-6 gap-1.5 sm:gap-3">
            {Array.from({ length: 6 }, (_, index) => <span key={index} data-testid="otp-slot" className={`flex aspect-square min-w-0 items-center justify-center rounded-full border border-field-line bg-field text-xl font-semibold text-ink sm:text-2xl ${focused && index === Math.min(cursor, 5) ? 'border-accent ring-2 ring-accent' : ''}`}>{code[index] || '\u00a0'}</span>)}
          </div>
          <input id="verification-code" className="absolute inset-0 h-full w-full cursor-text opacity-0" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required disabled={busy} value={code} onFocus={(event) => { setFocused(true); setCursor(event.currentTarget.selectionStart ?? 0); }} onBlur={() => setFocused(false)} onSelect={(event) => setCursor(event.currentTarget.selectionStart ?? 0)} onChange={(event) => { const value = event.target.value.replace(/\D/g, '').slice(0, 6); setCode(value); setCursor(Math.min(event.target.selectionStart ?? value.length, value.length)); }} />
        </div>
        <p className="mt-2 text-sm text-muted">You can type or paste the six-digit code.</p>
      </div>
      <div className="text-center text-sm text-muted">Didn't receive the code?{' '}
        <button type="button" disabled={busy || remaining > 0} onClick={() => { void resend(); }} className="font-semibold text-accent underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline">Resend code{remaining > 0 ? ` in ${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}` : ''}</button>
      </div>
      <button type="submit" disabled={busy || code.length !== 6} className="ui-primary w-full">{busy ? 'Please wait…' : 'Verify email'}</button>
    </form>
  );
}
