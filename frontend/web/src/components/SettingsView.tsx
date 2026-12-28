import { useState, type FormEvent } from 'react';
import { api, type User } from '../lib/api';

export function SettingsView({
  user,
  onUserUpdated,
  onLogout,
}: {
  user: User;
  onUserUpdated: (user: User) => void;
  onLogout: () => void;
}) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [bio, setBio] = useState('');
  const [saved, setSaved] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaved(false);
    const res = await api.patch<{ user: { id: string; display_name: string; email: string | null } }>('/profile', {
      displayName: displayName.trim(),
      bio: bio.trim() || undefined,
    });
    onUserUpdated({
      ...user,
      displayName: res.user.display_name,
    });
    setSaved(true);
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: 24 }}>
      <h2 style={{ marginTop: 0 }}>Settings</h2>
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14, background: '#121212', padding: 20, borderRadius: 12 }}>
        <div>
          <label style={{ display: 'block', fontSize: 13, color: '#a8a8a8', marginBottom: 6 }}>Email</label>
          <div style={{ fontSize: 14 }}>{user.email ?? '—'}</div>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 13, color: '#a8a8a8', marginBottom: 6 }}>Display Name</label>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            style={{ width: '100%', padding: 10, borderRadius: 8, border: 'none', background: '#262626', color: '#fff', boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 13, color: '#a8a8a8', marginBottom: 6 }}>Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell people about yourself..."
            rows={3}
            style={{ width: '100%', padding: 10, borderRadius: 8, border: 'none', background: '#262626', color: '#fff', boxSizing: 'border-box', resize: 'none' }}
          />
        </div>
        {saved && <div style={{ color: '#00a884', fontSize: 13 }}>Settings saved.</div>}
        <button
          type="submit"
          style={{ padding: 10, borderRadius: 8, border: 'none', background: '#0095f6', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
        >
          Save Changes
        </button>
      </form>

      <button
        onClick={onLogout}
        style={{ marginTop: 20, width: '100%', padding: 12, borderRadius: 10, border: '1px solid #262626', background: '#121212', color: '#ed4956', fontWeight: 600, cursor: 'pointer' }}
      >
        Log Out
      </button>
    </div>
  );
}
