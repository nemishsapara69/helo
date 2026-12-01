'use client';

import { useRef } from 'react';
import { X } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { useAuth } from '@/features/auth/context/AuthContext';
import { useTheme } from '@/features/theme/context/ThemeContext';
import { useChatPreferences } from '@/features/chat/useChatPreferences';
import { useChatSession } from '@/features/chat/useChatSession';
import { useChatMedia } from '@/features/chat/useChatMedia';
import { useChatSocket } from '@/features/chat/useChatSocket';
import { useChatActions } from '@/features/chat/useChatActions';
import { useChatPartnerTools } from '@/features/chat/useChatPartnerTools';
import { useChatReport } from '@/features/chat/useChatReport';
import { ChatTopBar } from '@/features/chat/ChatTopBar';
import { StageViewport } from '@/features/chat/StageViewport';
import { CallControls } from '@/features/chat/CallControls';
import { ChatSidebar } from '@/features/chat/ChatSidebar';
import { ReportModal } from '@/features/chat/ReportModal';

export function ChatPage() {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const session = useChatSession();
  const call = useChatMedia({
    setChatState: session.setChatState,
    setNegotiatedCallMode: session.setNegotiatedCallMode,
  });
  const prefs = useChatPreferences(user);
  const actions = useChatActions({ prefs, session, call, user });
  const tools = useChatPartnerTools({ prefs, session, call });
  const report = useChatReport({
    sessionId: session.sessionId,
    partner: session.partner,
    lastPartner: session.lastPartner,
  });

  const callModeRef = useRef(prefs.callMode);
  callModeRef.current = prefs.callMode;
  const modeRef = useRef(prefs.mode);
  modeRef.current = prefs.mode;

  useChatSocket({
    call,
    session,
    modeRef,
    callModeRef,
    joinQueue: actions.joinQueue,
  });

  const controlCallMode = actions.isInActiveSession ? session.negotiatedCallMode : prefs.callMode;

  const handleSelectMode = (modeId: string) => {
    prefs.setMode(modeId);
    if (session.chatState === 'searching') {
      actions.joinQueue(modeId);
    }
  };

  return (
    <div className="min-h-dvh lg:h-dvh flex flex-col bg-neutral-50 dark:bg-[#0E0A1C] text-neutral-900 dark:text-neutral-100 transition-colors lg:overflow-hidden">
      <Header />

      <ChatTopBar
        prefs={prefs}
        onlineStats={session.onlineStats}
        isDark={isDark}
        toggleTheme={toggleTheme}
        onSelectMode={handleSelectMode}
      />

      {/* Main Split Workspace: Video Stage + Chat Sidebar */}
      <main className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0">
        {/* Left: Video / Call Stage */}
        <section className="lg:col-span-8 flex flex-col gap-3 min-h-[380px] lg:min-h-0 lg:h-full">
          {session.statusBanner && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-between gap-3">
              <span>{session.statusBanner}</span>
              <button
                type="button"
                onClick={() => session.setStatusBanner(null)}
                aria-label="Dismiss notice"
                className="text-amber-700 dark:text-amber-300 hover:text-amber-950 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {call.mediaNotice && (
            <div className="rounded-lg border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] px-4 py-2 text-xs text-neutral-600 dark:text-neutral-300">
              {call.mediaNotice}
            </div>
          )}

          <StageViewport
            remoteVideoRef={call.remoteVideoRef}
            localVideoRef={call.localVideoRef}
            isInActiveSession={actions.isInActiveSession}
            hasRemoteStream={call.hasRemoteStream}
            negotiatedCallMode={session.negotiatedCallMode}
            partner={session.partner}
            chatState={session.chatState}
            mode={prefs.mode}
            callMode={prefs.callMode}
            camEnabled={call.camEnabled}
            countryFilter={prefs.countryFilter}
            speedTimer={session.speedTimer}
            sharedInterests={session.sharedInterests}
            icebreaker={session.icebreaker}
            onDismissIcebreaker={() => session.setIcebreaker(null)}
            onStart={() => actions.joinQueue()}
            onCancelSearch={actions.handleEndCall}
          />

          <CallControls
            hasCamera={call.hasCamera && controlCallMode === 'video'}
            canRetryCamera={prefs.callMode === 'video' && !actions.isInActiveSession}
            micEnabled={call.micEnabled && controlCallMode !== 'text'}
            hasMic={call.hasMic && controlCallMode !== 'text'}
            isRequestingMedia={call.isRequestingMedia}
            canRetryMic={prefs.callMode !== 'text' && !actions.isInActiveSession}
            camEnabled={call.camEnabled && controlCallMode === 'video'}
            icebreakerLoading={session.icebreakerLoading}
            mode={prefs.mode}
            isInActiveSession={actions.isInActiveSession}
            friendSent={session.friendSent}
            friendReceived={session.friendReceived}
            chatState={session.chatState}
            canReport={Boolean(session.partner || session.lastPartner)}
            onToggleMic={actions.handleToggleMic}
            onToggleCam={actions.handleToggleCam}
            onRequestIcebreaker={tools.handleRequestIcebreaker}
            onFriendAction={actions.handleFriendAction}
            onNext={actions.handleNext}
            onReport={() => report.setReportOpen(true)}
            onBlock={tools.handleBlockPartner}
            onEnd={actions.handleEndCall}
          />
        </section>

        {/* Right: Chat Sidebar */}
        <ChatSidebar
          messages={session.messages}
          partnerTyping={session.partnerTyping}
          autoTranslate={prefs.autoTranslate}
          language={prefs.language}
          chatState={session.chatState}
          lastPartner={session.lastPartner}
          ratingSubmitted={session.ratingSubmitted}
          messagesEndRef={session.messagesEndRef}
          draft={session.draft}
          isInActiveSession={actions.isInActiveSession}
          onRate={actions.handleRatePartner}
          onDraftChange={actions.handleDraftChange}
          onSend={actions.handleSendMessage}
        />
      </main>

      {/* Report Modal */}
      {report.reportOpen && <ReportModal report={report} />}
    </div>
  );
}
