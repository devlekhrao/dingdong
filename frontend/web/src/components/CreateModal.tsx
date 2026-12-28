import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { api } from '../lib/api';

interface Props {
  onClose: () => void;
  onCreated: () => void;
}

export function CreateModal({ onClose, onCreated }: Props) {
  const [kind, setKind] = useState<'post' | 'reel' | 'story'>('post');
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    try {
      const ext = file.name.split('.').pop() || 'bin';
      const { key, uploadUrl } = await api.post<{ key: string; uploadUrl: string }>('/media/presign', {
        contentType: file.type || 'application/octet-stream',
        ext,
      });
      await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file,
      });

      if (kind === 'story') {
        await api.post('/stories', { mediaKey: key, mediaMime: file.type });
      } else {
        await api.post('/posts', { kind, mediaKey: key, mediaMime: file.type, caption });
      }
      onCreated();
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'grid', placeItems: 'center', zIndex: 60 }}>
      <form
        onSubmit={handleSubmit}
        style={{ width: 400, background: '#262626', borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong>Create New</strong>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {(['post', 'reel', 'story'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              style={{
                flex: 1,
                padding: 8,
                borderRadius: 8,
                border: 'none',
                background: kind === k ? '#0095f6' : '#363636',
                color: '#fff',
                cursor: 'pointer',
                textTransform: 'capitalize',
              }}
            >
              {k}
            </button>
          ))}
        </div>

        <input
          type="file"
          accept={kind === 'reel' ? 'video/*' : 'image/*,video/*'}
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          required
        />

        {kind !== 'story' && (
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption..."
            rows={3}
            style={{ padding: 10, borderRadius: 8, border: 'none', background: '#121212', color: '#fff', resize: 'none' }}
          />
        )}

        <button
          type="submit"
          disabled={loading || !file}
          style={{ padding: 10, borderRadius: 8, border: 'none', background: '#0095f6', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
        >
          {loading ? 'Uploading...' : `Share ${kind}`}
        </button>
      </form>
    </div>
  );
}
