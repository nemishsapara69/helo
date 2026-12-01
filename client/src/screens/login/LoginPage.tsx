'use client';

import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { LoginForm } from './LoginForm';
import { SignupForm } from './SignupForm';
import { SignupInterests } from './SignupInterests';
import { SignupConsent } from './SignupConsent';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { useAuthForms, type AuthTab } from './useAuthForms';

const TABS: Array<{ id: Exclude<AuthTab, 'forgot'>; label: string }> = [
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
    <div className="min-h-screen flex flex-col bg-neutral-50 dark:bg-[#0E0A1C] text-neutral-900 dark:text-neutral-100 transition-colors">
      <Header />
      <main className="flex-1 mx-auto w-full max-w-xl px-4 sm:px-6 py-12">
        <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] p-6 sm:p-8">
          <div className="flex items-center gap-1 rounded-lg bg-neutral-100 dark:bg-[#0E0A1C] p-1 mb-6">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                aria-pressed={form.tab === tab.id}
                className={`flex-1 rounded-md py-2 text-sm font-semibold transition-colors cursor-pointer ${
                  form.tab === tab.id
                    ? 'bg-white dark:bg-white/15 text-neutral-950 dark:text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {form.error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/15 px-4 py-3 text-sm text-red-700 dark:text-red-300"
            >
              {form.error}
            </div>
          )}

          {form.notice && (
            <div role="status" className="mb-5 rounded-lg border border-blue-200 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-500/15 px-4 py-3 text-sm text-blue-800 dark:text-blue-200">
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
        </div>
      </main>
      <Footer />
    </div>
  );
}
