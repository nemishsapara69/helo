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
    <div className="ui-card px-4 py-3 flex flex-wrap items-center justify-between gap-3 transition-colors">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleMic}
          aria-label={micLabel}
          disabled={isRequestingMedia || (!hasMic && !canRetryMic)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer disabled:cursor-not-allowed ui-disabled ${
            micEnabled
              ? 'border-field-line bg-subtle text-ink hover:bg-hover'
              : 'border-danger bg-danger-soft text-danger'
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
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer disabled:cursor-not-allowed ui-disabled ${
            camEnabled
              ? 'border-field-line bg-subtle text-neutral-800 dark:text-white hover:bg-hover'
              : 'border-danger bg-danger-soft text-danger'
          }`}
        >
          {camEnabled ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
          <span className="hidden sm:inline">{hasCamera ? (camEnabled ? 'Camera' : 'Cam off') : cameraLabel}</span>
        </button>

        <button
          type="button"
          onClick={onRequestIcebreaker}
          disabled={icebreakerLoading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-field-line bg-subtle px-3 py-2 text-xs font-medium text-ink hover:bg-hover ui-disabled cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-accent" />
          <span>{icebreakerLoading ? 'Thinking…' : 'Icebreaker'}</span>
        </button>

        {mode === 'make_a_friend' && isInActiveSession && (
          <button
            type="button"
            disabled={friendSent}
            onClick={onFriendAction}
            className="inline-flex items-center gap-1.5 rounded-lg border border-field-line bg-accent-soft px-3 py-2 text-xs font-medium text-accent hover:bg-hover ui-disabled cursor-pointer"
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
          className="inline-flex items-center gap-1.5 rounded-lg bg-action px-4 py-2 text-xs font-semibold text-white hover:bg-action-hover transition-colors cursor-pointer"
        >
          <SkipForward className="w-4 h-4" />
          <span>Next</span>
        </button>

        <button
          type="button"
          onClick={onReport}
          disabled={!canReport}
          className="inline-flex items-center gap-1.5 rounded-lg border border-field-line bg-subtle px-3 py-2 text-xs font-medium text-ink hover:bg-hover ui-disabled cursor-pointer"
        >
          <Flag className="w-4 h-4 text-warning" />
          <span className="hidden sm:inline">Report</span>
        </button>

        <button
          type="button"
          onClick={onBlock}
          disabled={!isInActiveSession}
          className="inline-flex items-center gap-1.5 rounded-lg border border-field-line bg-subtle px-3 py-2 text-xs font-medium text-ink hover:bg-hover ui-disabled cursor-pointer"
        >
          <Ban className="w-4 h-4 text-danger" />
          <span className="hidden sm:inline">Block</span>
        </button>

        <button
          type="button"
          onClick={onEnd}
          disabled={chatState === 'idle' || chatState === 'disconnected'}
          className="inline-flex items-center gap-1.5 rounded-lg bg-danger-action px-3.5 py-2 text-xs font-semibold text-white hover:bg-danger-hover ui-disabled cursor-pointer"
        >
          <PhoneOff className="w-4 h-4" />
          <span>End</span>
        </button>
      </div>
    </div>
  );
}
