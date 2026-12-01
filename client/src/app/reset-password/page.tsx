import { Suspense } from 'react';
import { ResetPasswordPage } from '@/screens/misc/ResetPasswordPage';

export default function Page() {
  return (
    <Suspense fallback={<p className="p-8" role="status">Loading…</p>}>
      <ResetPasswordPage />
    </Suspense>
  );
}
