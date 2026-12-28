import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

const API = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';
const ALL_PERMISSIONS = ['home', 'my_cases', 'tickets', 'create_user', 'saw_rules', 'marketing', 'help'];

interface RbacRole {
  name: string;
  permissions: string[];
}

export function App() {
  const [roles, setRoles] = useState<RbacRole[]>([]);

  async function load() {
    const res = await fetch(`${API}/internal/rbac/roles`).then((r) => r.json());
    setRoles(res.items ?? []);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function togglePermission(role: RbacRole, perm: string) {
    const next = role.permissions.includes(perm)
      ? role.permissions.filter((p) => p !== perm)
      : [...role.permissions, perm];
    await fetch(`${API}/internal/rbac/roles/${encodeURIComponent(role.name)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ permissions: next }),
    });
    await load();
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#1c1e21', padding: 32 }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <h1 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
          <ShieldCheck size={26} color="#0064e0" /> RBAC & Access Control Admin
        </h1>
        <p style={{ color: '#65676b', marginBottom: 24 }}>
          Control which SRT modules each employee role can access. Changes sync immediately via <code>backend/api</code>.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {roles.map((role) => (
            <div key={role.name} style={{ background: '#ffffff', border: '1px solid #e4e6eb', borderRadius: 12, padding: 20 }}>
              <strong style={{ fontSize: 16 }}>{role.name}</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
                {ALL_PERMISSIONS.map((perm) => {
                  const active = role.permissions.includes(perm);
                  return (
                    <button
                      key={perm}
                      onClick={() => togglePermission(role, perm)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 999,
                        border: '1px solid #d0d5dd',
                        background: active ? '#0064e0' : '#ffffff',
                        color: active ? '#ffffff' : '#1c1e21',
                        fontSize: 13,
                        fontWeight: 500,
                        cursor: 'pointer',
                      }}
                    >
                      {perm}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
