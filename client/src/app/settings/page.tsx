import { Suspense } from 'react';
import { SettingsPage } from '@/screens/settings/SettingsPage';

export default function Page() {
  return (
    <Suspense fallback={<p className="p-8" role="status">Loading settings…</p>}>
      <SettingsPage />
    </Suspense>
  );
}
