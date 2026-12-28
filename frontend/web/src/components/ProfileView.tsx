import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import { MediaAsset } from './MediaAsset';

interface ProfileData {
  user: { id: string; display_name: string; bio: string | null };
  followersCount: number;
  followingCount: number;
  isFollowing: boolean;
  posts: Array<{ id: string; kind: string; media_key: string; media_mime: string | null; caption: string | null }>;
}

export function ProfileView({ userId, currentUserId }: { userId: string; currentUserId: string }) {
  const [data, setData] = useState<ProfileData | null>(null);
  const [highlights, setHighlights] = useState<Array<{ id: string; title: string; stories_count: number }>>([]);
  const [editingBio, setEditingBio] = useState(false);
  const [bio, setBio] = useState('');

  async function load() {
    const [res, hlRes] = await Promise.all([
      api.get<ProfileData>(`/profile/${userId}`),
      api.get<{ items: Array<{ id: string; title: string; stories_count: number }> }>(`/profile/${userId}/highlights`),
    ]);
    setData(res);
    setHighlights(hlRes.items);
    setBio(res.user.bio ?? '');
  }

  useEffect(() => {
    load();
  }, [userId]);

  if (!data) return <div style={{ padding: 24, color: '#a8a8a8' }}>Loading profile...</div>;

  const isMe = userId === currentUserId;

  async function toggleFollow() {
    if (!data) return;
    if (data.isFollowing) {
      await api.del(`/users/${userId}/follow`);
    } else {
      await api.post(`/users/${userId}/follow`, {});
    }
    await load();
  }

  async function saveBio(e: FormEvent) {
    e.preventDefault();
    await api.patch('/profile', { bio });
    setEditingBio(false);
    await load();
  }

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: 24 }}>
      <div style={{ display: 'flex', gap: 28, alignItems: 'center', paddingBottom: 24, borderBottom: '1px solid #262626' }}>
        <div
          style={{
            width: 84,
            height: 84,
            borderRadius: '50%',
            background: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)',
            display: 'grid',
            placeItems: 'center',
            fontSize: 32,
            fontWeight: 700,
          }}
        >
          {data.user.display_name[0]?.toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <h2 style={{ margin: 0 }}>{data.user.display_name}</h2>
            {isMe ? (
              <button
                onClick={() => setEditingBio(!editingBio)}
                style={{ padding: '6px 14px', borderRadius: 8, border: 'none', background: '#262626', color: '#fff', cursor: 'pointer' }}
              >
                Edit profile
              </button>
            ) : (
              <button
                onClick={toggleFollow}
                style={{
                  padding: '6px 16px',
                  borderRadius: 8,
                  border: 'none',
                  background: data.isFollowing ? '#262626' : '#0095f6',
                  color: '#fff',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {data.isFollowing ? 'Following' : 'Follow'}
              </button>
            )}
          </div>
          <div style={{ display: 'flex', gap: 24, marginTop: 12, fontSize: 14 }}>
            <span><strong>{data.posts.length}</strong> posts</span>
            <span><strong>{data.followersCount}</strong> followers</span>
            <span><strong>{data.followingCount}</strong> following</span>
          </div>
          {editingBio ? (
            <form onSubmit={saveBio} style={{ marginTop: 10, display: 'flex', gap: 8 }}>
              <input
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write a bio..."
                style={{ flex: 1, padding: 6, borderRadius: 6, border: 'none', background: '#262626', color: '#fff' }}
              />
              <button type="submit" style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: '#0095f6', color: '#fff' }}>
                Save
              </button>
            </form>
          ) : (
            <div style={{ marginTop: 10, color: '#d4d4d4', fontSize: 14 }}>{data.user.bio || 'No bio yet.'}</div>
          )}
        </div>
      </div>

      {highlights.length > 0 && (
        <div style={{ display: 'flex', gap: 16, padding: '16px 0', overflowX: 'auto' }}>
          {highlights.map((h) => (
            <div key={h.id} style={{ textAlign: 'center', minWidth: 64 }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', border: '2px solid #262626', display: 'grid', placeItems: 'center', fontSize: 12, color: '#a8a8a8' }}>
                {h.stories_count}
              </div>
              <div style={{ fontSize: 12, marginTop: 4 }}>{h.title}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, marginTop: 16 }}>
        {data.posts.map((p) => (
          <div key={p.id} style={{ aspectRatio: '1 / 1', background: '#121212', overflow: 'hidden' }}>
            <MediaAsset
              mediaKey={p.media_key}
              mime={p.media_mime}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
