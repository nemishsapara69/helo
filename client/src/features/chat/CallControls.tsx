'use client';

import {
  Ban,
  Camera,
  CameraOff,
  Flag,
  Mic,
  MicOff,
  PhoneOff,
  SkipForward,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import type { ChatState } from './types';

interface CallControlsProps {
  micEnabled: boolean;
  hasMic: boolean;
  isRequestingMedia: boolean;
  canRetryMic: boolean;
  camEnabled: boolean;
  hasCamera: boolean;
  canRetryCamera: boolean;
  icebreakerLoading: boolean;
  mode: string;
  isInActiveSession: boolean;
  friendSent: boolean;
  friendReceived: boolean;
  chatState: ChatState;
  canReport: boolean;
  onToggleMic: () => void;
  onToggleCam: () => void;
  onRequestIcebreaker: () => void;
  onFriendAction: () => void;
  onNext: () => void;
  onReport: () => void;
  onBlock: () => void;
  onEnd: () => void;
}

export function CallControls({
  micEnabled,
  hasMic,
  isRequestingMedia,
  canRetryMic,
  camEnabled,
  hasCamera,
  canRetryCamera,
  icebreakerLoading,
  mode,
  isInActiveSession,
  friendSent,
  friendReceived,
  chatState,
  canReport,
  onToggleMic,
  onToggleCam,
  onRequestIcebreaker,
  onFriendAction,
  onNext,
  onReport,
  onBlock,
  onEnd,
}: CallControlsProps) {
  let micLabel = micEnabled ? 'Mute microphone' : 'Unmute microphone';
  if (!hasMic) micLabel = canRetryMic ? 'Enable microphone' : 'Microphone unavailable';
  if (isRequestingMedia) micLabel = 'Requesting microphone…';

  let cameraLabel = camEnabled ? 'Turn camera off' : 'Turn camera on';
  if (!hasCamera) cameraLabel = canRetryCamera ? 'Enable camera' : 'Camera unavailable';

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] px-4 py-3 flex flex-wrap items-center justify-between gap-3 transition-colors">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleMic}
          aria-label={micLabel}
          disabled={isRequestingMedia || (!hasMic && !canRetryMic)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
            micEnabled
              ? 'border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-white/5 text-neutral-800 dark:text-white hover:bg-neutral-100 dark:hover:bg-white/10'
              : 'border-red-500/40 bg-red-50 dark:bg-red-500/20 text-red-700 dark:text-red-200'
          }`}
        >
          {micEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          <span className="hidden sm:inline">{hasMic && !isRequestingMedia ? (micEnabled ? 'Mic on' : 'Muted') : micLabel}</span>
        </button>

        <button
          type="button"
          onClick={onToggleCam}
          aria-label={cameraLabel}
          disabled={isRequestingMedia || (!hasCamera && !canRetryCamera)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
            camEnabled
              ? 'border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-white/5 text-neutral-800 dark:text-white hover:bg-neutral-100 dark:hover:bg-white/10'
              : 'border-red-500/40 bg-red-50 dark:bg-red-500/20 text-red-700 dark:text-red-200'
          }`}
        >
          {camEnabled ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
          <span className="hidden sm:inline">{hasCamera ? (camEnabled ? 'Camera' : 'Cam off') : cameraLabel}</span>
        </button>

        <button
          type="button"
          onClick={onRequestIcebreaker}
          disabled={icebreakerLoading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-white/5 px-3 py-2 text-xs font-medium text-neutral-800 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-white/10 disabled:opacity-60 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>{icebreakerLoading ? 'Thinking…' : 'Icebreaker'}</span>
        </button>

        {mode === 'make_a_friend' && isInActiveSession && (
          <button
            type="button"
            disabled={friendSent}
            onClick={onFriendAction}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-50 dark:bg-blue-600/20 px-3 py-2 text-xs font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-600/30 disabled:opacity-60 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{friendSent ? 'Friends ✓' : friendReceived ? 'Accept friend' : 'Add friend'}</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
        >
          <SkipForward className="w-4 h-4" />
          <span>Next</span>
        </button>

        <button
          type="button"
          onClick={onReport}
          disabled={!canReport}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-white/5 px-3 py-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-white/10 disabled:opacity-40 cursor-pointer"
        >
          <Flag className="w-4 h-4 text-amber-500 dark:text-amber-400" />
          <span className="hidden sm:inline">Report</span>
        </button>

        <button
          type="button"
          onClick={onBlock}
          disabled={!isInActiveSession}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-white/5 px-3 py-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-white/10 disabled:opacity-40 cursor-pointer"
        >
          <Ban className="w-4 h-4 text-red-500 dark:text-red-400" />
          <span className="hidden sm:inline">Block</span>
        </button>

        <button
          type="button"
          onClick={onEnd}
          disabled={chatState === 'idle' || chatState === 'disconnected'}
          className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-40 cursor-pointer"
        >
          <PhoneOff className="w-4 h-4" />
          <span>End</span>
        </button>
      </div>
    </div>
  );
}
