import { useCallback, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { fetchTurnCredentials } from '@/lib/api';
import type { CallMode, ChatState } from './types';

interface UseChatMediaArgs {
  setChatState: (state: ChatState) => void;
  setNegotiatedCallMode: (mode: CallMode) => void;
}

export function useChatMedia({ setChatState, setNegotiatedCallMode }: UseChatMediaArgs) {
  const [micEnabled, setMicEnabled] = useState(true);
  const [camEnabled, setCamEnabled] = useState(true);
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);
  const [hasRemoteStream, setHasRemoteStream] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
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
    async (requestedMode: CallMode) => {
      if (requestedMode === 'text') {
        stopLocalMedia();
        return null;
      }
      if (localStreamRef.current) {
        return localStreamRef.current;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setMediaNotice('Camera/microphone API unavailable here; continuing with text chat.');
        return null;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: requestedMode === 'video',
          audio: true,
        });
        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        setMediaNotice(null);
        setMicEnabled(true);
        setCamEnabled(requestedMode === 'video');
        return stream;
      } catch {
        setMediaNotice('Camera or microphone permission unavailable. Continuing in text-ready mode.');
        return null;
      }
    },
    [stopLocalMedia]
  );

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
      if (stream) {
        for (const track of stream.getTracks()) {
          pc.addTrack(track, stream);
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
    [cleanupPeerConnection, ensureLocalMedia, setChatState, setNegotiatedCallMode]
  );

  return {
    socketRef,
    pcRef,
    localStreamRef,
    localVideoRef,
    remoteVideoRef,
    micEnabled,
    setMicEnabled,
    camEnabled,
    setCamEnabled,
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
