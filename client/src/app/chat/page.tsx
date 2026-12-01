import { Suspense } from 'react';
import { ChatPage } from '@/screens/chat/ChatPage';

export default function Page() {
  return (
    <Suspense fallback={<p className="p-8" role="status">Loading…</p>}>
      <ChatPage />
    </Suspense>
  );
}
