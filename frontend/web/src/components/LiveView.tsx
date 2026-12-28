import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Room, RoomEvent, Track } from 'livekit-client';
import { Radio, Send, X } from 'lucide-react';
import { api } from '../lib/api';

interface LiveStream {
  id: string;
  host_id: string;
  host_name: string;
  title: string;
  room_name: string;
}

interface LiveComment {
  id: string;
  author_name: string;
  body: string;
}

export function LiveView() {
  const [streams, setStreams] = useState<LiveStream[]>([]);
  const [activeStream, setActiveStream] = useState<LiveStream | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [title, setTitle] = useState('');
  const [comments, setComments] = useState<LiveComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const roomRef = useRef<Room | null>(null);
  const videoContainerRef = useRef<HTMLDivElement | null>(null);

  async function loadStreams() {
    const res = await api.get<{ items: LiveStream[] }>('/live');
    setStreams(res.items);
  }

  useEffect(() => {
    loadStreams();
    return () => {
      roomRef.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!activeStream) return;
    const t = setInterval(async () => {
      const res = await api.get<{ items: LiveComment[] }>(`/live/${activeStream.id}/comments`);
      setComments(res.items);
    }, 2000);
    return () => clearInterval(t);
  }, [activeStream?.id]);

  async function goLive(e: FormEvent) {
    e.preventDefault();
    const res = await api.post<{ stream: LiveStream; url: string; token: string }>('/live/start', {
      title: title.trim() || 'Live Stream',
    });
    const room = new Room();
    await room.connect(res.url, res.token);
    await room.localParticipant.setMicrophoneEnabled(true);
    await room.localParticipant.setCameraEnabled(true);
    const camPub = room.localParticipant.getTrackPublication(Track.Source.Camera);
    if (camPub?.track && videoContainerRef.current) {
      videoContainerRef.current.innerHTML = '';
      const el = camPub.track.attach();
      el.style.width = '100%';
      el.style.borderRadius = '12px';
      videoContainerRef.current.appendChild(el);
    }
    roomRef.current = room;
    setIsHost(true);
    setActiveStream(res.stream);
    setTitle('');
    await loadStreams();
  }

  async function joinStream(s: LiveStream) {
    const res = await api.post<{ stream: LiveStream; url: string; token: string }>(`/live/${s.id}/join`, {});
    const room = new Room();
    room.on(RoomEvent.TrackSubscribed, (track) => {
      if (!videoContainerRef.current) return;
      const el = track.attach();
      if (track.kind === Track.Kind.Video) {
        el.style.width = '100%';
        el.style.borderRadius = '12px';
      }
      videoContainerRef.current.appendChild(el);
    });
    await room.connect(res.url, res.token);
    roomRef.current = room;
    setIsHost(false);
    setActiveStream(res.stream);
  }

  async function leaveStream() {
    if (activeStream && isHost) {
      await api.post(`/live/${activeStream.id}/end`, {});
    }
    roomRef.current?.disconnect();
    roomRef.current = null;
    setActiveStream(null);
    setComments([]);
    await loadStreams();
  }

  async function sendComment(e: FormEvent) {
    e.preventDefault();
    if (!activeStream || !commentText.trim()) return;
    await api.post(`/live/${activeStream.id}/comments`, { body: commentText.trim() });
    setCommentText('');
    const res = await api.get<{ items: LiveComment[] }>(`/live/${activeStream.id}/comments`);
    setComments(res.items);
  }

  if (activeStream) {
    return (
      <div style={{ maxWidth: 680, margin: '0 auto', padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <span style={{ background: '#ed4956', padding: '2px 8px', borderRadius: 6, fontSize: 12, fontWeight: 700, marginRight: 8 }}>LIVE</span>
            <strong>{activeStream.title}</strong>
          </div>
          <button onClick={leaveStream} style={{ background: '#262626', border: 'none', color: '#fff', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
            <X size={16} /> {isHost ? 'End Live' : 'Leave'}
          </button>
        </div>

        <div ref={videoContainerRef} style={{ minHeight: 320, background: '#121212', borderRadius: 12, overflow: 'hidden' }} />

        <div style={{ marginTop: 16, background: '#121212', borderRadius: 12, padding: 12 }}>
          <div style={{ maxHeight: 160, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
            {comments.map((c) => (
              <div key={c.id} style={{ fontSize: 14 }}>
                <strong>{c.author_name}</strong> {c.body}
              </div>
            ))}
          </div>
          <form onSubmit={sendComment} style={{ display: 'flex', gap: 8 }}>
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Comment on live..."
              style={{ flex: 1, padding: 8, borderRadius: 8, border: 'none', background: '#262626', color: '#fff' }}
            />
            <button type="submit" style={{ background: '#0095f6', border: 'none', borderRadius: 8, padding: '8px 12px', color: '#fff', cursor: 'pointer' }}>
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: 24 }}>
      <h2 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
        <Radio size={22} color="#ed4956" /> Instagram Live
      </h2>
      <form onSubmit={goLive} style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Stream title..."
          style={{ flex: 1, padding: 10, borderRadius: 8, border: 'none', background: '#262626', color: '#fff' }}
        />
        <button type="submit" style={{ padding: '10px 16px', borderRadius: 8, border: 'none', background: '#ed4956', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
          Go Live
        </button>
      </form>

      {streams.length === 0 ? (
        <div style={{ color: '#a8a8a8' }}>No one is live right now.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {streams.map((s) => (
            <div key={s.id} style={{ padding: 14, background: '#121212', borderRadius: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>{s.title}</strong>
                <div style={{ fontSize: 13, color: '#a8a8a8' }}>Host: {s.host_name}</div>
              </div>
              <button onClick={() => joinStream(s)} style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#0095f6', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
                Watch
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
