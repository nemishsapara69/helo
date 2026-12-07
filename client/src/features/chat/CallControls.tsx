'use client';

import {
  Ban,
  Camera,
  CameraOff,
  Flag,
  AlertTriangle,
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
  mediaNotice?: string | null;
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
  mediaNotice,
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
  if (mediaNotice?.startsWith('Requesting camera')) {
    cameraLabel = 'Requesting camera…';
  } else if (isRequestingMedia) {
    cameraLabel = 'Requesting media…';
  } else if (!hasCamera) {
    const cameraUnavailable = mediaNotice?.toLowerCase().includes('camera unavailable') ?? false;
    cameraLabel = canRetryCamera
      ? cameraUnavailable
        ? 'Retry camera'
        : 'Enable camera'
      : 'Camera unavailable';
  }
  const cameraUnavailable = mediaNotice?.toLowerCase().includes('camera unavailable') ?? false;
  const cameraButtonText = cameraUnavailable ? 'Camera unavailable' : cameraLabel;
  const cameraAriaLabel = cameraUnavailable ? 'Retry camera' : cameraLabel;

  const icebreakerDisabled = icebreakerLoading || !isInActiveSession;
  const reportDisabled = !canReport;
  const blockDisabled = !isInActiveSession;
  const endDisabled = chatState === 'idle' || chatState === 'disconnected';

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
          aria-label={cameraAriaLabel}
          disabled={isRequestingMedia || (!hasCamera && !canRetryCamera)}
          title={
            cameraUnavailable
              ? 'Camera unavailable. Check browser permission and your camera device.'
              : undefined
          }
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer disabled:cursor-not-allowed ui-disabled ${
            cameraUnavailable
              ? 'border-warning bg-warning-soft text-warning hover:bg-hover'
              : camEnabled
              ? 'border-field-line bg-subtle text-neutral-800 dark:text-white hover:bg-hover'
              : 'border-danger bg-danger-soft text-danger'
          }`}
        >
          {cameraUnavailable ? <AlertTriangle className="w-4 h-4" /> : camEnabled ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
          <span className="hidden sm:inline">{hasCamera ? (camEnabled ? 'Camera' : 'Cam off') : cameraButtonText}</span>
        </button>

        <button
          type="button"
          onClick={onRequestIcebreaker}
          disabled={icebreakerDisabled}
          title={!isInActiveSession ? 'Start a chat to use Icebreaker' : undefined}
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
          disabled={reportDisabled}
          title={reportDisabled ? 'Report is available after you are matched' : undefined}
          className="inline-flex items-center gap-1.5 rounded-lg border border-field-line bg-subtle px-3 py-2 text-xs font-medium text-ink hover:bg-hover ui-disabled cursor-pointer"
        >
          <Flag className="w-4 h-4 text-warning" />
          <span className="hidden sm:inline">Report</span>
        </button>

        <button
          type="button"
          onClick={onBlock}
          disabled={blockDisabled}
          title={blockDisabled ? 'Block is available after you are matched' : undefined}
          className="inline-flex items-center gap-1.5 rounded-lg border border-field-line bg-subtle px-3 py-2 text-xs font-medium text-ink hover:bg-hover ui-disabled cursor-pointer"
        >
          <Ban className="w-4 h-4 text-danger" />
          <span className="hidden sm:inline">Block</span>
        </button>

        <button
          type="button"
          onClick={onEnd}
          aria-label="End call"
          disabled={endDisabled}
          title={endDisabled ? 'There is no active chat to end' : undefined}
          className="inline-flex items-center gap-1.5 rounded-lg bg-danger-action px-3.5 py-2 text-xs font-semibold text-white hover:bg-danger-hover ui-disabled cursor-pointer"
        >
          <PhoneOff className="w-4 h-4" />
          <span>End call</span>
        </button>
      </div>
    </div>
  );
}
