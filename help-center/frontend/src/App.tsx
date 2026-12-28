import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';

const HELP_API = import.meta.env.VITE_HELP_API_URL ?? 'http://localhost:4000';

interface Article {
  docId: string;
  category: string;
  title: string;
  body: string[];
  updatedAt: string;
}

export function App() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [active, setActive] = useState<Article | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetch(`${HELP_API}/articles`)
      .then((r) => r.json())
      .then((d) => {
        const items = (d.items as Article[]) ?? [];
        setArticles(items);
        const pathId = window.location.pathname.replace('/', '');
        const match = items.find((a) => a.docId === pathId) ?? items[0] ?? null;
        setActive(match);
      })
      .catch(() => {});
  }, []);

  const filtered = query.trim()
    ? articles.filter((a) => a.title.toLowerCase().includes(query.toLowerCase()))
    : articles;

  return (
    <div style={{ minHeight: '100vh', background: '#ffffff', color: '#1c1e21', display: 'flex', flexDirection: 'column' }}>
      <header style={{ height: 60, borderBottom: '1px solid #e4e6eb', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <strong style={{ fontSize: 20 }}>dingdong Help Centre</strong>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f0f2f5', border: '1px solid #e4e6eb', borderRadius: 20, padding: '8px 14px', width: 320 }}>
          <Search size={15} color="#65676b" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help articles..."
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontSize: 14 }}
          />
        </div>
      </header>

      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '300px 1fr' }}>
        <aside style={{ borderRight: '1px solid #e4e6eb', padding: '20px 14px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {filtered.map((a) => (
            <button
              key={a.docId}
              onClick={() => {
                setActive(a);
                window.history.replaceState(null, '', `/${a.docId}`);
              }}
              style={{
                textAlign: 'left',
                padding: '10px 12px',
                borderRadius: 8,
                border: 'none',
                background: active?.docId === a.docId ? '#f0f2f5' : 'transparent',
                color: active?.docId === a.docId ? '#0064e0' : '#1c1e21',
                fontWeight: active?.docId === a.docId ? 600 : 400,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              {a.title}
            </button>
          ))}
        </aside>

        <main style={{ padding: '36px 48px', maxWidth: 760 }}>
          {active ? (
            <>
              <h1 style={{ marginTop: 0, fontSize: 24 }}>{active.title}</h1>
              <div style={{ fontSize: 12, color: '#65676b', marginBottom: 20 }}>
                Article ID: {active.docId} • {active.category}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 15, lineHeight: 1.65 }}>
                {active.body.map((p, i) => (
                  <p key={i} style={{ margin: 0 }}>{p}</p>
                ))}
              </div>
            </>
          ) : (
            <div style={{ color: '#65676b' }}>Loading Help Centre...</div>
          )}
        </main>
      </div>
    </div>
  );
}
