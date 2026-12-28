import { useEffect, useRef, useState } from 'react';
import { Room, RoomEvent, Track } from 'livekit-client';
import { Mic, MicOff, PhoneOff, Video, VideoOff } from 'lucide-react';
import { api } from '../lib/api';

interface Props {
  conversationId: string;
  videoEnabled?: boolean;
  onClose: () => void;
}

export function CallModal({ conversationId, videoEnabled = true, onClose }: Props) {
  const roomRef = useRef<Room | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteMediaRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState('Connecting...');
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(videoEnabled);

  useEffect(() => {
    let active = true;
    async function join() {
      try {
        const res = await api.post<{ url: string; token: string; roomName: string }>(
          '/calls/token',
          { conversationId },
        );
        if (!active) return;

        const room = new Room();
        room.on(RoomEvent.TrackSubscribed, (track) => {
          if (!remoteMediaRef.current) return;
          const el = track.attach();
          if (track.kind === Track.Kind.Video) {
            el.style.width = '100%';
            el.style.maxHeight = '320px';
            el.style.borderRadius = '10px';
            el.style.objectFit = 'cover';
          }
          remoteMediaRef.current.appendChild(el);
        });

        await room.connect(res.url, res.token);
        await room.localParticipant.setMicrophoneEnabled(true);
        if (videoEnabled) {
          await room.localParticipant.setCameraEnabled(true);
          const camPub = room.localParticipant.getTrackPublication(Track.Source.Camera);
          if (camPub?.track && localVideoRef.current) {
            camPub.track.attach(localVideoRef.current);
          }
        }

        roomRef.current = room;
        setStatus(`Connected • ${res.roomName}`);
      } catch (err) {
        if (active) setStatus(`Call error: ${(err as Error).message}`);
      }
    }
    join();
    return () => {
      active = false;
      roomRef.current?.disconnect();
    };
  }, [conversationId, videoEnabled]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.85)',
        display: 'grid',
        placeItems: 'center',
        zIndex: 50,
      }}
    >
      <div
        style={{
          width: 480,
          padding: 24,
          borderRadius: 16,
          background: '#1c1e21',
          border: '1px solid #2f3336',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 18 }}>
          {videoEnabled ? 'Video Call' : 'Voice Call'}
        </div>
        <div style={{ color: '#8e8e8e', fontSize: 13 }}>{status}</div>

        <div ref={remoteMediaRef} style={{ minHeight: 120, display: 'flex', flexDirection: 'column', gap: 8 }} />

        {camOn && (
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            style={{ width: 140, height: 100, borderRadius: 10, objectFit: 'cover', alignSelf: 'flex-end', background: '#000' }}
          />
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
          <button
            onClick={async () => {
              const next = !micOn;
              await roomRef.current?.localParticipant.setMicrophoneEnabled(next);
              setMicOn(next);
            }}
            style={{ padding: 14, borderRadius: '50%', border: 'none', background: '#2f3336', color: '#fff', cursor: 'pointer' }}
          >
            {micOn ? <Mic size={20} /> : <MicOff size={20} />}
          </button>
          <button
            onClick={async () => {
              const next = !camOn;
              await roomRef.current?.localParticipant.setCameraEnabled(next);
              setCamOn(next);
            }}
            style={{ padding: 14, borderRadius: '50%', border: 'none', background: '#2f3336', color: '#fff', cursor: 'pointer' }}
          >
            {camOn ? <Video size={20} /> : <VideoOff size={20} />}
          </button>
          <button
            onClick={onClose}
            style={{ padding: 14, borderRadius: '50%', border: 'none', background: '#ed4956', color: '#fff', cursor: 'pointer' }}
          >
            <PhoneOff size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
