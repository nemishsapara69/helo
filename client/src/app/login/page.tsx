import { Suspense } from 'react';
import { LoginPage } from '@/screens/login/LoginPage';

export default function Page() {
  return (
    <Suspense fallback={<p className="p-8" role="status">Loading…</p>}>
      <LoginPage />
    </Suspense>
  );
}
