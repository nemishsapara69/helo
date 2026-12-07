'use client';

import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { LoginForm } from './LoginForm';
import { SignupForm } from './SignupForm';
import { SignupInterests } from './SignupInterests';
import { SignupConsent } from './SignupConsent';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { GoogleSignIn } from './GoogleSignIn';
import { EmailVerification } from './EmailVerification';
import { useAuthForms, type AuthTab } from './useAuthForms';

const TABS: Array<{ id: 'login' | 'signup'; label: string }> = [
  { id: 'login', label: 'Log in' },
  { id: 'signup', label: 'Create account' },
];

export function LoginPage() {
  const form = useAuthForms();

  const switchTab = (tab: AuthTab) => {
    form.setTab(tab);
    form.setError(null);
    form.setNotice(null);
  };

  return (
    <div className="auth-palette min-h-dvh flex flex-col bg-canvas text-ink transition-colors">
      <Header />
      <main className="flex-1 mx-auto w-full max-w-[36rem] px-4 py-8 sm:px-6 sm:py-14">
        <div className="ui-card p-4 sm:p-8">
          <div className="flex items-center gap-1 rounded-xl bg-subtle p-1 mb-7">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                aria-pressed={form.tab === tab.id}
                className={`min-h-11 flex-1 rounded-lg px-2 text-sm font-semibold transition-colors cursor-pointer ${
                  form.tab === tab.id
                    ? 'bg-panel text-accent shadow-sm'
                    : 'text-muted hover:bg-hover hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {form.error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-danger bg-danger-soft px-4 py-3 text-sm text-danger"
            >
              {form.error}
            </div>
          )}

          {form.notice && (
            <div role="status" className="mb-5 rounded-lg border border-line bg-accent-soft px-4 py-3 text-sm text-accent">
              {form.notice}
            </div>
          )}

          {form.tab === 'login' && <LoginForm form={form} />}

          {form.tab === 'signup' && (
            <form onSubmit={form.handleSignup} className="space-y-5">
              <SignupForm form={form} />
              <SignupInterests form={form} />
              <SignupConsent form={form} />
            </form>
          )}

          {form.tab === 'forgot' && <ForgotPasswordForm form={form} />}
          {form.tab === 'verify' && <EmailVerification email={form.verificationEmail} busy={form.submitting} onSubmit={form.handleVerify} onResend={form.handleResend} />}
          {(form.tab === 'login' || form.tab === 'signup') && <GoogleSignIn destination={form.from} />}
        </div>
      </main>
      <Footer />
    </div>
  );
}
