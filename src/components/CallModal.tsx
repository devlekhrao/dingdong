'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { CallSignal, CallType, Profile } from '@/types/dingdong';
import { supabase } from '@/lib/supabase';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  MonitorUp,
  PhoneIncoming,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface CallModalProps {
  currentUser: Profile;
  chatId: string;
  callType: CallType;
  isIncoming: boolean;
  incomingOffer?: CallSignal;
  remoteName: string;
  onClose: () => void;
}

const getIceServers = (): RTCIceServer[] => {
  const servers: RTCIceServer[] = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ];
  if (
    process.env.NEXT_PUBLIC_TURN_URL &&
    process.env.NEXT_PUBLIC_TURN_USERNAME &&
    process.env.NEXT_PUBLIC_TURN_CREDENTIAL
  ) {
    servers.push({
      urls: process.env.NEXT_PUBLIC_TURN_URL,
      username: process.env.NEXT_PUBLIC_TURN_USERNAME,
      credential: process.env.NEXT_PUBLIC_TURN_CREDENTIAL,
    });
  }
  return servers;
};

export default function CallModal({
  currentUser,
  chatId,
  callType,
  isIncoming,
  incomingOffer,
  remoteName,
  onClose,
}: CallModalProps) {
  const [status, setStatus] = useState<'ringing' | 'connecting' | 'connected'>(
    isIncoming ? 'ringing' : 'connecting'
  );
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(callType === 'video');
  const [speakerOn, setSpeakerOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const callIdRef = useRef<string>(
    incomingOffer?.callId || crypto.randomUUID()
  );

  const cleanup = useCallback(() => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    pcRef.current?.close();
    pcRef.current = null;
    localStreamRef.current = null;
  }, []);

  const sendSignal = useCallback(
    (signal: Omit<CallSignal, 'fromUserId' | 'fromUserName' | 'chatId' | 'callType'>) => {
      supabase.channel(`calls:${chatId}`).send({
        type: 'broadcast',
        event: 'signal',
        payload: {
          ...signal,
          chatId,
          callType,
          fromUserId: currentUser.id,
          fromUserName: currentUser.display_name,
        },
      });
    },
    [chatId, callType, currentUser.id, currentUser.display_name]
  );

  const startPeerConnection = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: callType === 'video',
    });
    localStreamRef.current = stream;
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = stream;
    }

    const pc = new RTCPeerConnection({ iceServers: getIceServers() });
    pcRef.current = pc;

    stream.getTracks().forEach((track) => pc.addTrack(track, stream));

    pc.ontrack = (event) => {
      if (remoteVideoRef.current && event.streams[0]) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
      setStatus('connected');
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        sendSignal({
          type: 'ice-candidate',
          callId: callIdRef.current,
          candidate: event.candidate.toJSON(),
        });
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        setStatus('connected');
      } else if (
        pc.connectionState === 'disconnected' ||
        pc.connectionState === 'failed'
      ) {
        cleanup();
        onClose();
      }
    };

    return pc;
  }, [callType, cleanup, onClose, sendSignal]);

  // Outgoing call initialization
  useEffect(() => {
    if (isIncoming) return;
    let mounted = true;

    (async () => {
      try {
        const pc = await startPeerConnection();
        if (!mounted) return;
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        sendSignal({
          type: 'offer',
          callId: callIdRef.current,
          sdp: offer,
        });
      } catch (err) {
        console.error('Failed to start call:', err);
        cleanup();
        onClose();
      }
    })();

    return () => {
      mounted = false;
    };
  }, [isIncoming, startPeerConnection, sendSignal, cleanup, onClose]);

  // Listen for WebRTC signals
  useEffect(() => {
    const channel = supabase.channel(`calls:${chatId}`);
    channel
      .on('broadcast', { event: 'signal' }, async ({ payload }) => {
        const sig = payload as CallSignal;
        if (sig.fromUserId === currentUser.id) return;

        if (sig.type === 'answer' && sig.sdp && pcRef.current) {
          await pcRef.current.setRemoteDescription(
            new RTCSessionDescription(sig.sdp)
          );
          setStatus('connected');
        } else if (
          sig.type === 'ice-candidate' &&
          sig.candidate &&
          pcRef.current
        ) {
          try {
            await pcRef.current.addIceCandidate(
              new RTCIceCandidate(sig.candidate)
            );
          } catch (e) {
            console.error('ICE error:', e);
          }
        } else if (sig.type === 'hangup' || sig.type === 'reject') {
          cleanup();
          onClose();
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [chatId, currentUser.id, cleanup, onClose]);

  const handleAccept = async () => {
    if (!incomingOffer?.sdp) return;
    setStatus('connecting');
    try {
      const pc = await startPeerConnection();
      await pc.setRemoteDescription(
        new RTCSessionDescription(incomingOffer.sdp)
      );
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      sendSignal({
        type: 'answer',
        callId: incomingOffer.callId,
        sdp: answer,
      });
    } catch (err) {
      console.error('Accept call failed:', err);
      cleanup();
      onClose();
    }
  };

  const handleDeclineOrHangup = () => {
    sendSignal({
      type: status === 'ringing' ? 'reject' : 'hangup',
      callId: callIdRef.current,
    });
    cleanup();
    onClose();
  };

  const toggleMic = () => {
    localStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !micOn;
    });
    setMicOn(!micOn);
  };

  const toggleCam = () => {
    localStreamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = !camOn;
    });
    setCamOn(!camOn);
  };

  const toggleSpeaker = () => {
    if (remoteVideoRef.current) {
      remoteVideoRef.current.muted = speakerOn;
    }
    setSpeakerOn(!speakerOn);
  };

  const toggleScreenShare = async () => {
    if (!pcRef.current) return;
    if (!screenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
        });
        const screenTrack = screenStream.getVideoTracks()[0];
        const sender = pcRef.current
          .getSenders()
          .find((s) => s.track?.kind === 'video');
        if (sender) await sender.replaceTrack(screenTrack);
        screenTrack.onended = () => setScreenSharing(false);
        setScreenSharing(true);
      } catch (e) {
        console.error('Screen share cancelled:', e);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-between p-6 text-white">
      {/* Top Info */}
      <div className="text-center mt-4">
        <p className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
          {callType === 'video' ? 'Dingdong Video Call' : 'Dingdong Audio Call'}
        </p>
        <h2 className="text-2xl font-bold mt-1">{remoteName}</h2>
        <p className="text-sm text-slate-400 mt-1">
          {status === 'ringing'
            ? 'Incoming call...'
            : status === 'connecting'
            ? 'Connecting...'
            : 'Connected'}
        </p>
      </div>

      {/* Video Stage */}
      <div className="relative w-full max-w-3xl flex-1 my-6 rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center">
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className={`w-full h-full object-cover ${
            callType === 'audio' ? 'hidden' : ''
          }`}
        />
        {callType === 'audio' && (
          <div className="w-28 h-28 rounded-full bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-4xl font-bold text-emerald-400">
            {remoteName.charAt(0).toUpperCase()}
          </div>
        )}

        {/* Local PIP */}
        {callType === 'video' && (
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="w-36 h-28 object-cover rounded-xl border-2 border-slate-700 absolute bottom-4 right-4 bg-slate-800"
          />
        )}
      </div>

      {/* Controls */}
      {status === 'ringing' ? (
        <div className="flex items-center gap-6 mb-4">
          <button
            onClick={handleDeclineOrHangup}
            className="p-4 rounded-full bg-red-600 hover:bg-red-500 transition cursor-pointer"
            title="Decline"
          >
            <PhoneOff className="w-6 h-6" />
          </button>
          <button
            onClick={handleAccept}
            className="p-4 rounded-full bg-emerald-600 hover:bg-emerald-500 transition animate-pulse cursor-pointer"
            title="Accept"
          >
            <PhoneIncoming className="w-6 h-6" />
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={toggleSpeaker}
            className={`p-3.5 rounded-full transition cursor-pointer ${
              speakerOn ? 'bg-slate-800 hover:bg-slate-700' : 'bg-amber-600'
            }`}
            title={speakerOn ? 'Speaker On' : 'Speaker Muted'}
          >
            {speakerOn ? (
              <Volume2 className="w-5 h-5" />
            ) : (
              <VolumeX className="w-5 h-5" />
            )}
          </button>

          <button
            onClick={toggleMic}
            className={`p-3.5 rounded-full transition cursor-pointer ${
              micOn ? 'bg-slate-800 hover:bg-slate-700' : 'bg-red-600'
            }`}
            title={micOn ? 'Mute' : 'Unmute'}
          >
            {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>

          {callType === 'video' && (
            <>
              <button
                onClick={toggleCam}
                className={`p-3.5 rounded-full transition cursor-pointer ${
                  camOn ? 'bg-slate-800 hover:bg-slate-700' : 'bg-red-600'
                }`}
                title={camOn ? 'Turn Camera Off' : 'Turn Camera On'}
              >
                {camOn ? (
                  <Video className="w-5 h-5" />
                ) : (
                  <VideoOff className="w-5 h-5" />
                )}
              </button>
              <button
                onClick={toggleScreenShare}
                className={`p-3.5 rounded-full transition cursor-pointer ${
                  screenSharing
                    ? 'bg-emerald-600'
                    : 'bg-slate-800 hover:bg-slate-700'
                }`}
                title="Share Screen"
              >
                <MonitorUp className="w-5 h-5" />
              </button>
            </>
          )}

          <button
            onClick={handleDeclineOrHangup}
            className="p-3.5 rounded-full bg-red-600 hover:bg-red-500 transition cursor-pointer"
            title="End Call"
          >
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
