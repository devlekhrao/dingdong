import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { api } from '../lib/api';

interface SearchUser {
  id: string;
  display_name: string;
  email: string | null;
}

const HISTORY_KEY = 'dingdong_search_history';

export function SearchView({
  onOpenProfile,
  onMessageUser,
}: {
  onOpenProfile: (userId: string) => void;
  onMessageUser: (user: SearchUser) => void;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchUser[]>([]);
  const [history, setHistory] = useState<SearchUser[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    } catch {
      return [];
    }
  });

  function saveToHistory(u: SearchUser) {
    const next = [u, ...history.filter((h) => h.id !== u.id)].slice(0, 10);
    setHistory(next);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  }

  function removeFromHistory(id: string) {
    const next = history.filter((h) => h.id !== id);
    setHistory(next);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  }

  function clearHistory() {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  }

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const t = setTimeout(async () => {
      const res = await api.get<{ items: SearchUser[] }>(
        `/users/search?q=${encodeURIComponent(query.trim())}`,
      );
      setResults(res.items);
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  const listToShow = query.trim() ? results : history;

  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: 24, width: '100%' }}>
      <h2 style={{ marginTop: 0 }}>Search</h2>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#262626', borderRadius: 12, padding: '10px 14px', marginBottom: 20 }}>
        <Search size={18} color="#a8a8a8" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search people by name or email..."
          autoFocus
          style={{ flex: 1, background: 'none', border: 'none', color: '#fff', outline: 'none', fontSize: 15 }}
        />
        {query && (
          <button onClick={() => setQuery('')} style={{ background: 'none', border: 'none', color: '#a8a8a8', cursor: 'pointer' }}>
            <X size={16} />
          </button>
        )}
      </div>

      {!query.trim() && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <strong style={{ fontSize: 14, color: '#e0e0e0' }}>Recent</strong>
          {history.length > 0 && (
            <button onClick={clearHistory} style={{ background: 'none', border: 'none', color: '#0095f6', fontSize: 13, cursor: 'pointer' }}>
              Clear all
            </button>
          )}
        </div>
      )}

      {listToShow.length === 0 ? (
        <div style={{ color: '#a8a8a8', fontSize: 14 }}>
          {query.trim() ? 'No users found.' : 'No recent searches.'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {listToShow.map((u) => (
            <div
              key={u.id}
              style={{ padding: 12, background: '#121212', borderRadius: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <div
                onClick={() => {
                  saveToHistory(u);
                  onOpenProfile(u.id);
                }}
                style={{ cursor: 'pointer' }}
              >
                <div style={{ fontWeight: 600 }}>{u.display_name}</div>
                {u.email && <div style={{ fontSize: 12, color: '#a8a8a8' }}>{u.email}</div>}
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  onClick={() => {
                    saveToHistory(u);
                    onMessageUser(u);
                  }}
                  style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: '#0095f6', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
                >
                  Message
                </button>
                {!query.trim() && (
                  <button
                    onClick={() => removeFromHistory(u.id)}
                    style={{ background: 'none', border: 'none', color: '#a8a8a8', cursor: 'pointer' }}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
