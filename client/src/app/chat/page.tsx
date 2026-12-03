import { Suspense } from 'react';
import { ChatPage } from '@/screens/chat/ChatPage';
import { RequireAuth } from '@/features/auth/guards/RequireAuth';

export default function Page() {
  return (
    <Suspense fallback={<p className="p-8" role="status">Loading…</p>}>
      <RequireAuth><ChatPage /></RequireAuth>
    </Suspense>
  );
}
