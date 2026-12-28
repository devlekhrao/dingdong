import { useEffect, useState } from 'react';
import { api } from '../lib/api';

interface Notif {
  id: string;
  actor_name: string;
  type: 'like' | 'comment' | 'follow';
  created_at: string;
}

export function NotificationsView() {
  const [items, setItems] = useState<Notif[]>([]);

  useEffect(() => {
    api.get<{ items: Notif[] }>('/notifications').then((r) => setItems(r.items));
  }, []);

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: 24 }}>
      <h2 style={{ marginTop: 0 }}>Notifications</h2>
      {items.length === 0 ? (
        <div style={{ color: '#a8a8a8' }}>No notifications yet.</div>
      ) : (
        items.map((n) => (
          <div key={n.id} style={{ padding: '12px 0', borderBottom: '1px solid #262626' }}>
            <strong>{n.actor_name}</strong>{' '}
            {n.type === 'like' && 'liked your post.'}
            {n.type === 'comment' && 'commented on your post.'}
            {n.type === 'follow' && 'started following you.'}
          </div>
        ))
      )}
    </div>
  );
}
