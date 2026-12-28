import { useEffect, useState, type FormEvent } from 'react';
import { Bookmark, Heart, MessageCircle, X } from 'lucide-react';
import { api } from '../lib/api';
import { MediaAsset } from './MediaAsset';

interface PostItem {
  id: string;
  user_id: string;
  author_name: string;
  kind: 'post' | 'reel';
  media_key: string;
  media_mime: string | null;
  caption: string | null;
  likes_count: number;
  comments_count: number;
  liked_by_me: boolean;
  bookmarked_by_me: boolean;
}

interface StoryItem {
  id: string;
  user_id: string;
  author_name: string;
  media_key: string;
  media_mime: string | null;
  views_count: number;
}

export function FeedView({
  mode,
  onOpenProfile,
  refreshKey,
}: {
  mode: 'home' | 'explore' | 'reels';
  onOpenProfile: (userId: string) => void;
  refreshKey: number;
}) {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [stories, setStories] = useState<StoryItem[]>([]);
  const [activeStory, setActiveStory] = useState<StoryItem | null>(null);
  const [commentPostId, setCommentPostId] = useState<string | null>(null);
  const [comments, setComments] = useState<Array<{ id: string; author_name: string; body: string }>>([]);
  const [commentText, setCommentText] = useState('');

  async function load() {
    const q = mode === 'reels' ? '?kind=reel' : '';
    const [feedRes, storiesRes] = await Promise.all([
      api.get<{ items: PostItem[] }>(`/feed${q}`),
      mode === 'home' ? api.get<{ items: StoryItem[] }>('/stories') : Promise.resolve({ items: [] }),
    ]);
    setPosts(feedRes.items);
    setStories(storiesRes.items);
  }

  useEffect(() => {
    load();
  }, [mode, refreshKey]);

  async function toggleLike(postId: string) {
    await api.post(`/posts/${postId}/like`, {});
    await load();
  }

  async function toggleBookmark(postId: string) {
    await api.post(`/posts/${postId}/bookmark`, {});
    await load();
  }

  async function openComments(postId: string) {
    setCommentPostId(postId);
    const res = await api.get<{ items: Array<{ id: string; author_name: string; body: string }> }>(
      `/posts/${postId}/comments`,
    );
    setComments(res.items);
  }

  async function submitComment(e: FormEvent) {
    e.preventDefault();
    if (!commentPostId || !commentText.trim()) return;
    await api.post(`/posts/${commentPostId}/comments`, { body: commentText.trim() });
    setCommentText('');
    await openComments(commentPostId);
    await load();
  }

  if (mode === 'explore') {
    return (
      <div style={{ maxWidth: 900, margin: '0 auto', padding: 20, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
        {posts.map((p) => (
          <div key={p.id} style={{ aspectRatio: '1 / 1', background: '#121212', overflow: 'hidden' }}>
            <MediaAsset mediaKey={p.media_key} mime={p.media_mime} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: '16px 0' }}>
      {mode === 'home' && stories.length > 0 && (
        <div style={{ display: 'flex', gap: 14, overflowX: 'auto', padding: '8px 0 18px', borderBottom: '1px solid #262626' }}>
          {stories.map((s) => (
            <div
              key={s.id}
              onClick={() => {
                setActiveStory(s);
                api.post(`/stories/${s.id}/view`, {}).catch(() => {});
              }}
              style={{ textAlign: 'center', cursor: 'pointer', minWidth: 64 }}
            >
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  padding: 2,
                  background: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <div style={{ width: 54, height: 54, borderRadius: '50%', background: '#000', display: 'grid', placeItems: 'center', fontWeight: 700 }}>
                  {s.author_name[0]?.toUpperCase()}
                </div>
              </div>
              <div style={{ fontSize: 11, marginTop: 4, color: '#e0e0e0' }}>{s.author_name}</div>
            </div>
          ))}
        </div>
      )}

      {posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 48, color: '#a8a8a8' }}>
          No {mode === 'reels' ? 'reels' : 'posts'} yet. Click <strong>Create</strong> in the sidebar to share one!
        </div>
      ) : (
        posts.map((p) => (
          <article key={p.id} style={{ borderBottom: '1px solid #262626', paddingBottom: 16, marginBottom: 16 }}>
            <div
              onClick={() => onOpenProfile(p.user_id)}
              style={{ padding: '10px 4px', fontWeight: 600, cursor: 'pointer' }}
            >
              {p.author_name}
            </div>
            <MediaAsset
              mediaKey={p.media_key}
              mime={p.media_mime}
              style={{ width: '100%', maxHeight: 540, objectFit: 'cover', borderRadius: 6, background: '#121212' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 4px' }}>
              <div style={{ display: 'flex', gap: 16 }}>
                <button onClick={() => toggleLike(p.id)} style={{ background: 'none', border: 'none', color: p.liked_by_me ? '#ed4956' : '#fff', cursor: 'pointer' }}>
                  <Heart size={22} fill={p.liked_by_me ? '#ed4956' : 'none'} />
                </button>
                <button onClick={() => openComments(p.id)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                  <MessageCircle size={22} />
                </button>
              </div>
              <button onClick={() => toggleBookmark(p.id)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                <Bookmark size={22} fill={p.bookmarked_by_me ? '#fff' : 'none'} />
              </button>
            </div>
            <div style={{ padding: '0 4px', fontSize: 14, fontWeight: 600 }}>{p.likes_count} likes</div>
            {p.caption && (
              <div style={{ padding: '4px 4px', fontSize: 14 }}>
                <strong>{p.author_name}</strong> {p.caption}
              </div>
            )}
            {p.comments_count > 0 && (
              <div
                onClick={() => openComments(p.id)}
                style={{ padding: '2px 4px', fontSize: 13, color: '#a8a8a8', cursor: 'pointer' }}
              >
                View all {p.comments_count} comments
              </div>
            )}
          </article>
        ))
      )}

      {activeStory && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)', display: 'grid', placeItems: 'center', zIndex: 70 }}>
          <div style={{ width: 380, position: 'relative' }}>
            <button
              onClick={() => setActiveStory(null)}
              style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(0,0,0,0.6)', border: 'none', color: '#fff', borderRadius: '50%', padding: 6, cursor: 'pointer', zIndex: 2 }}
            >
              <X size={20} />
            </button>
            <MediaAsset mediaKey={activeStory.media_key} mime={activeStory.media_mime} style={{ width: '100%', borderRadius: 12 }} />
            <div style={{ marginTop: 8, fontSize: 13, color: '#a8a8a8' }}>
              {activeStory.author_name} • {activeStory.views_count} views
            </div>
          </div>
        </div>
      )}

      {commentPostId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'grid', placeItems: 'center', zIndex: 70 }}>
          <div style={{ width: 400, background: '#262626', borderRadius: 12, padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <strong>Comments</strong>
              <button onClick={() => setCommentPostId(null)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ maxHeight: 240, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
              {comments.map((c) => (
                <div key={c.id} style={{ fontSize: 14 }}>
                  <strong>{c.author_name}</strong> {c.body}
                </div>
              ))}
            </div>
            <form onSubmit={submitComment} style={{ display: 'flex', gap: 8 }}>
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                style={{ flex: 1, padding: 8, borderRadius: 8, border: 'none', background: '#121212', color: '#fff' }}
              />
              <button type="submit" style={{ padding: '8px 12px', borderRadius: 8, border: 'none', background: '#0095f6', color: '#fff', cursor: 'pointer' }}>
                Post
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
