'use client';

import type { RefObject } from 'react';
import { AlertTriangle, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PersonAvatar } from '@/components/ui/Avatar';
import { VoiceWaveformGraphic } from '@/components/graphics/LiveMatchGraphic';
import type { CallMode, ChatState, PartnerInfo } from './types';
import { DisconnectedStage, IdleStage, SearchingStage } from './StageEmptyStates';

interface StageViewportProps {
  remoteVideoRef: RefObject<HTMLVideoElement | null>;
  localVideoRef: RefObject<HTMLVideoElement | null>;
  isInActiveSession: boolean;
  hasRemoteStream: boolean;
  negotiatedCallMode: CallMode;
  partner: PartnerInfo | null;
  chatState: ChatState;
  mode: string;
  callMode: CallMode;
  camEnabled: boolean;
  localDisplayName: string;
  localAvatar?: string;
  countryFilter: string;
  speedTimer: number | null;
  sharedInterests: string[];
  icebreaker: string | null;
  onDismissIcebreaker: () => void;
  onStart: () => void;
  onCancelSearch: () => void;
}

export function StageViewport({
  remoteVideoRef,
  localVideoRef,
  isInActiveSession,
  hasRemoteStream,
  negotiatedCallMode,
  partner,
  chatState,
  mode,
  callMode,
  camEnabled,
  localDisplayName,
  localAvatar,
  countryFilter,
  speedTimer,
  sharedInterests,
  icebreaker,
  onDismissIcebreaker,
  onStart,
  onCancelSearch,
}: StageViewportProps) {
  return (
    <div className="relative flex-1 overflow-hidden ui-card flex items-center justify-center transition-colors min-h-[288px]">
      {/* Remote Video element */}
      <video
        ref={remoteVideoRef}
        autoPlay
        playsInline
        className={`w-full h-full object-cover ${
          isInActiveSession && hasRemoteStream && negotiatedCallMode === 'video'
            ? 'block'
            : 'hidden'
        }`}
      />

      {/* Partner overlay when connected in audio/text or waiting for remote track */}
      {isInActiveSession && (!hasRemoteStream || negotiatedCallMode !== 'video') && partner && (
        <div className="flex flex-col items-center text-center px-6 py-10">
          <PersonAvatar name={partner.display_name} src={partner.avatar} size="xl" />
          <h2 className="mt-4 font-display text-xl font-bold text-ink">
            {partner.display_name}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {partner.age} · {partner.country} · Trust {partner.trust_score}%
          </p>
          <p className="mt-3 text-xs text-muted">
            {negotiatedCallMode === 'text'
              ? 'Text chat session active'
              : negotiatedCallMode === 'audio'
                ? 'Voice call active'
                : 'Connecting peer-to-peer video…'}
          </p>
          {negotiatedCallMode === 'audio' && <VoiceWaveformGraphic />}
        </div>
      )}

      {/* Idle / Searching / Disconnected Stage States */}
      {chatState === 'idle' && (
        <IdleStage mode={mode} callMode={callMode} onStart={onStart} />
      )}
      {chatState === 'searching' && (
        <SearchingStage
          countryFilter={countryFilter}
          mode={mode}
          onCancel={onCancelSearch}
        />
      )}
      {chatState === 'disconnected' && <DisconnectedStage onStart={onStart} />}

      {/* Top-left Partner Identity + Shared Interests Overlay */}
      {isInActiveSession && partner && (
        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
          <div className="rounded-lg bg-black/75 backdrop-blur-md border border-white/10 px-3.5 py-2 pointer-events-auto">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <span>{partner.display_name}</span>
              <span className="text-neutral-400">·</span>
              <span className="text-xs font-normal text-neutral-300 tabular-nums">
                Age {partner.age}
              </span>
              <span className="text-neutral-400">·</span>
              <span className="text-xs font-medium text-blue-400 tabular-nums">
                Trust {partner.trust_score}%
              </span>
            </div>
            {sharedInterests.length > 0 && (
              <p className="mt-0.5 text-xs text-neutral-300">
                Shared interests: {sharedInterests.join(' · ')}
              </p>
            )}
          </div>

          {/* Speed Round Countdown Timer */}
          {speedTimer !== null && (
            <div className="rounded-lg bg-black/80 backdrop-blur-md border border-field-line px-3.5 py-2 font-mono text-sm font-semibold text-blue-400 tabular-nums">
              Speed Round: {speedTimer}s
            </div>
          )}
        </div>
      )}

      {/* Dismissable AI Icebreaker Banner */}
      <AnimatePresence>
        {icebreaker && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-20 left-3 right-3 mx-auto max-w-lg rounded-lg border border-line bg-panel backdrop-blur-md p-3.5 flex items-start justify-between gap-3 shadow-md"
          >
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] font-medium text-accent">
                  Icebreaker prompt
                </p>
                <p className="mt-0.5 text-sm text-ink">
                  {icebreaker}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissIcebreaker}
              aria-label="Dismiss icebreaker"
              className="text-muted hover:text-ink shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-Left Local Video Preview */}
      <div
        className={`absolute bottom-3 left-3 w-36 sm:w-44 aspect-video overflow-hidden rounded-lg border border-field-line bg-subtle shadow-lg ${
          callMode === 'video' ? 'block' : 'hidden'
        }`}
      >
        <video
          ref={localVideoRef}
          autoPlay
          muted
          playsInline
          className={`w-full h-full object-cover ${camEnabled ? 'block' : 'hidden'}`}
        />
        {!camEnabled && (
          <div className="w-full h-full flex flex-col items-center justify-end gap-0.5 bg-panel pb-1 text-xs">
            <PersonAvatar name={localDisplayName} src={localAvatar} size="md" />
            <span title={localDisplayName} className="max-w-[90%] truncate font-medium text-ink">{localDisplayName}</span>
          </div>
        )}
        <span className="absolute top-1.5 left-1.5 rounded bg-black/60 px-1.5 py-0.5 text-[11px] font-medium text-white">
          You
        </span>
        <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 rounded bg-black/60 px-1.5 py-0.5 text-[11px] font-medium text-white">
          <AlertTriangle className="h-3 w-3 text-warning" />
          Camera off
        </span>
      </div>
    </div>
  );
}
