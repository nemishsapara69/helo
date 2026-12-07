import { useCallback, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { fetchTurnCredentials } from '@/lib/api';
import type { CallMode, ChatState } from './types';

interface UseChatMediaArgs {
  setChatState: (state: ChatState) => void;
  setNegotiatedCallMode: (mode: CallMode) => void;
}

type MediaIntent = 'call' | 'camera' | 'microphone';

export function useChatMedia({ setChatState, setNegotiatedCallMode }: UseChatMediaArgs) {
  const [micEnabled, setMicEnabled] = useState(false);
  const [camEnabled, setCamEnabled] = useState(false);
  const [hasCamera, setHasCamera] = useState(false);
  const [hasMic, setHasMic] = useState(false);
  const [isRequestingMedia, setIsRequestingMedia] = useState(false);
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);
  const [hasRemoteStream, setHasRemoteStream] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const mediaRequestRef = useRef<Promise<MediaStream | null> | null>(null);
  const mediaGenerationRef = useRef(0);
  const capturedModeRef = useRef<CallMode | null>(null);
  const cameraPreferenceRef = useRef(true);
  const micPreferenceRef = useRef(true);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);

  const cleanupPeerConnection = useCallback(() => {
    if (pcRef.current) {
      pcRef.current.onicecandidate = null;
      pcRef.current.ontrack = null;
      pcRef.current.onconnectionstatechange = null;
      pcRef.current.close();
      pcRef.current = null;
    }
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
    setHasRemoteStream(false);
  }, []);

  const stopLocalMedia = useCallback(() => {
    mediaGenerationRef.current++;
    mediaRequestRef.current = null;
    setIsRequestingMedia(false);
    setHasMic(false);
    setMicEnabled(false);
    setCamEnabled(false);
    setHasCamera(false);
    capturedModeRef.current = null;
    if (localStreamRef.current) {
      for (const track of localStreamRef.current.getTracks()) {
        track.stop();
      }
      localStreamRef.current = null;
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
  }, []);

  const ensureLocalMedia = useCallback(
    async (requestedMode: CallMode, retryCamera = false, intent: MediaIntent = 'call') => {
      if (requestedMode === 'text' && intent === 'call') {
        stopLocalMedia();
        return null;
      }

      const wantsCamera = intent === 'camera' || (intent === 'call' && requestedMode === 'video');
      const wantsMicrophone = intent === 'microphone' || (intent === 'call' && requestedMode !== 'text');
      const hasLiveCamera = localStreamRef.current?.getVideoTracks().some(track => track.readyState === 'live');
      const hasLiveMicrophone = localStreamRef.current?.getAudioTracks().some(track => track.readyState === 'live');
      if (!retryCamera && (!wantsCamera || hasLiveCamera) && (!wantsMicrophone || hasLiveMicrophone)) {
        return localStreamRef.current;
      }
      if (mediaRequestRef.current) return mediaRequestRef.current;
      const devices = navigator.mediaDevices;
      if (!devices?.getUserMedia) {
        setMediaNotice(
          requestedMode === 'video'
            ? 'Camera access requires HTTPS or localhost. Check the browser permission and camera device, then retry.'
            : 'Microphone access requires HTTPS or localhost. Text chat is still available.'
        );
        return null;
      }

      const generation = mediaGenerationRef.current;
      const request = async () => {
        let stream: MediaStream;
        let notice: string | null = null;
        try {
          stream = await devices.getUserMedia({ video: wantsCamera, audio: wantsMicrophone });
        } catch {
          if (generation !== mediaGenerationRef.current) return null;

          const existing = localStreamRef.current;
          if (intent === 'camera') {
            setMediaNotice('Camera unavailable. Check your camera device or browser permission.');
            return existing;
          }
          if (intent === 'microphone') {
            setMediaNotice('Microphone unavailable. Check your input device or browser permission.');
            return existing;
          }

          try {
            if (requestedMode === 'video' && existing?.getAudioTracks().some(track => track.readyState === 'live')) {
              capturedModeRef.current = requestedMode;
              setMediaNotice('Camera unavailable. Your microphone and text chat are still available.');
              return existing;
            }
            if (requestedMode !== 'video') throw new Error('Audio capture failed');
            stream = await devices.getUserMedia({ video: false, audio: true });
            notice = 'Camera unavailable. Your microphone and text chat are still available.';
          } catch {
            if (generation === mediaGenerationRef.current) {
              setMediaNotice(
                requestedMode === 'video'
                  ? 'Camera unavailable. Check browser permission and your camera device, then retry. Your microphone and text chat are still available.'
                  : 'Microphone unavailable. Check this site’s microphone permission and your input device, then try again. Text chat is still available.'
              );
            }
            return null;
          }
        }

        if (generation !== mediaGenerationRef.current) {
          stream.getTracks().forEach(track => track.stop());
          return null;
        }
        const existing = localStreamRef.current;
        if (existing && intent === 'camera') {
          existing.getVideoTracks().forEach(track => track.stop());
          stream = new MediaStream([
            ...existing.getAudioTracks().filter(track => track.readyState === 'live'),
            ...stream.getVideoTracks(),
          ]);
        } else if (existing && intent === 'microphone') {
          existing.getAudioTracks().forEach(track => track.stop());
          stream = new MediaStream([
            ...existing.getVideoTracks().filter(track => track.readyState === 'live'),
            ...stream.getAudioTracks(),
          ]);
        } else {
          existing?.getTracks().forEach(track => track.stop());
        }
        localStreamRef.current = stream;
        capturedModeRef.current = requestedMode;
        const audioTracks = stream.getAudioTracks().filter(track => track.readyState === 'live');
        for (const track of audioTracks) {
          track.enabled = micPreferenceRef.current;
          track.addEventListener('ended', () => {
            if (localStreamRef.current !== stream) return;
            const hasLiveAudio = audioTracks.some(audio => audio.readyState === 'live');
            setHasMic(hasLiveAudio);
            setMicEnabled(audioTracks.some(audio => audio.readyState === 'live' && audio.enabled));
            if (!hasLiveAudio) setMediaNotice('Microphone disconnected. Reconnect it to use audio in your next match.');
          }, { once: true });
        }
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        setMediaNotice(notice);
        setHasMic(audioTracks.length > 0);
        setMicEnabled(audioTracks.length > 0 && micPreferenceRef.current);
        const videoTracks = stream.getVideoTracks().filter(track => track.readyState === 'live');
        for (const track of videoTracks) {
          track.enabled = cameraPreferenceRef.current;
          track.addEventListener('ended', () => {
            if (localStreamRef.current !== stream) return;
            setHasCamera(videoTracks.some(video => video.readyState === 'live'));
            setCamEnabled(videoTracks.some(video => video.readyState === 'live' && video.enabled));
          }, { once: true });
        }
        setHasCamera(videoTracks.length > 0);
        setCamEnabled(videoTracks.length > 0 && cameraPreferenceRef.current);
        if (wantsCamera && videoTracks.length === 0 && !notice) {
          setMediaNotice(
            'Camera unavailable. Check browser permission and your camera device, then retry. Your microphone and text chat are still available.'
          );
        }
        if (wantsMicrophone && audioTracks.length === 0 && !notice) {
          setMediaNotice('Microphone unavailable. Check your input device or browser permission.');
        }
        return stream;
      };

      setIsRequestingMedia(true);
      const pending = request().finally(() => {
        if (generation !== mediaGenerationRef.current) return;
        mediaRequestRef.current = null;
        setIsRequestingMedia(false);
      });
      mediaRequestRef.current = pending;
      return pending;
    },
    [stopLocalMedia]
  );

  const toggleMic = () => {
    const tracks = localStreamRef.current?.getAudioTracks().filter(track => track.readyState === 'live');
    if (!tracks?.length) return;
    const enabled = !tracks.some(track => track.enabled);
    micPreferenceRef.current = enabled;
    for (const track of tracks) track.enabled = enabled;
    setMicEnabled(enabled);
  };

  const toggleCamera = () => {
    const tracks = localStreamRef.current?.getVideoTracks().filter(track => track.readyState === 'live');
    if (!tracks?.length) return;
    const enabled = !tracks.some(track => track.enabled);
    cameraPreferenceRef.current = enabled;
    for (const track of tracks) track.enabled = enabled;
    setCamEnabled(enabled);
  };

  const setupPeerConnection = useCallback(
    async (isInitiator: boolean, activeCallMode: CallMode) => {
      cleanupPeerConnection();
      let iceServers: RTCIceServer[] = [{ urls: 'stun:stun.l.google.com:19302' }];
      try {
        const creds = await fetchTurnCredentials();
        if (creds.iceServers?.length) {
          iceServers = creds.iceServers as RTCIceServer[];
        }
      } catch {
        // use default STUN
      }

      const pc = new RTCPeerConnection({ iceServers });
      pcRef.current = pc;

      const stream = await ensureLocalMedia(activeCallMode);
      if (pcRef.current !== pc) return;
      if (stream) {
        for (const track of stream.getTracks()) {
          if (track.readyState === 'live' && (track.kind === 'audio' || activeCallMode === 'video')) {
            pc.addTrack(track, stream);
          }
        }
      }

      pc.ontrack = (event) => {
        const [remoteStream] = event.streams;
        if (remoteVideoRef.current && remoteStream) {
          remoteVideoRef.current.srcObject = remoteStream;
          setHasRemoteStream(true);
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socketRef.current?.emit('ice-candidate', { candidate: event.candidate });
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') {
          setChatState('connected');
        } else if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
          // Fall back to text chat so the conversation can continue
          setNegotiatedCallMode('text');
          setChatState('connected');
          setMediaNotice(
            pc.connectionState === 'failed'
              ? 'Peer-to-peer video connection failed. Switched to text chat.'
              : 'Video connection lost. Continuing in text mode.'
          );
          cleanupPeerConnection();
          stopLocalMedia();
        } else if (pc.connectionState === 'closed') {
          cleanupPeerConnection();
        }
      };

      if (isInitiator && activeCallMode !== 'text') {
        const offer = await pc.createOffer({
          offerToReceiveAudio: true,
          offerToReceiveVideo: activeCallMode === 'video',
        });
        await pc.setLocalDescription(offer);
        socketRef.current?.emit('offer', { sdp: offer });
      }
    },
    [cleanupPeerConnection, ensureLocalMedia, setChatState, setNegotiatedCallMode, stopLocalMedia]
  );

  return {
    socketRef,
    pcRef,
    localStreamRef,
    localVideoRef,
    remoteVideoRef,
    micEnabled,
    hasMic,
    isRequestingMedia,
    toggleMic,
    camEnabled,
    hasCamera,
    toggleCamera,
    mediaNotice,
    setMediaNotice,
    hasRemoteStream,
    setHasRemoteStream,
    cleanupPeerConnection,
    stopLocalMedia,
    ensureLocalMedia,
    setupPeerConnection,
  };
}

export type ChatMedia = ReturnType<typeof useChatMedia>;
