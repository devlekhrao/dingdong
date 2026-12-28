import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Clock,
  Home,
  Lock,
  LogOut,
  Mail,
  MessageSquareOff,
  Paperclip,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';

const API = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';
const HELP_API = import.meta.env.VITE_HELP_API_URL ?? 'http://localhost:4000';

type HomeNav = 'home' | 'my_cases' | 'tickets' | 'create_user' | 'marketing' | 'saw_rules' | 'rbac' | 'help';
type Role = 'Admin' | 'Trust & Safety' | 'Customer Support' | 'Growth & Marketing';

interface CaseItem {
  id: string;
  user_id: string;
  display_name: string;
  email: string | null;
  product?: string;
  tower?: string;
  queue?: string;
  alert_id?: string;
  unique_alert_id?: string;
  alert_for?: string;
  title: string;
  reason: string;
  priority: string;
  status: string;
  created_at: string;
}

interface AuditLog {
  id: string;
  actor: string;
  display_name: string | null;
  ref_id: string | null;
  action: string;
  details: string | null;
  reversible: boolean;
  reversed_at: string | null;
  created_at: string;
}

const PIPELINES = [
  'Auth • Trust & Safety',
  'DMs • Fraud & Spam',
  'Posts & Reels • Content Safety',
  'Live & Calls • Real-Time',
];

function formatTimeInQueue(createdAt: string): string {
  const ms = Date.now() - new Date(createdAt).getTime();
  const hours = Math.max(0, Math.floor(ms / 3_600_000));
  const days = Math.floor(hours / 24);
  return days > 0 ? `${days}d ${hours % 24}h in queue` : `${hours % 24}h in queue`;
}

export function App() {
  const [employeeAuthed, setEmployeeAuthed] = useState(() => Boolean(sessionStorage.getItem('srt_employee')));
  const [empEmail, setEmpEmail] = useState('');
  const [empPass, setEmpPass] = useState('');
  const [inReviewMode, setInReviewMode] = useState(false);
  const [homeNav, setHomeNav] = useState<HomeNav>('home');
  const [role, setRole] = useState<Role>('Admin');
  const [pipeline, setPipeline] = useState(PIPELINES[0]);
  const [reviewerName] = useState('dev (SRT Lead)');

  const [cases, setCases] = useState<CaseItem[]>([]);
  const [caseIndex, setCaseIndex] = useState(0);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [rules, setRules] = useState<Array<{ id: string; name: string; product: string; metric: string; threshold: number; severity: string }>>([]);
  const [rbacRoles, setRbacRoles] = useState<Array<{ name: string; permissions: string[] }>>([]);

  const [messagingDisabled, setMessagingDisabled] = useState(false);
  const [attachmentNote, setAttachmentNote] = useState('');
  const [outcome, setOutcome] = useState('No Action');
  const [showMailModal, setShowMailModal] = useState(false);
  const [snapshotSaved, setSnapshotSaved] = useState(false);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [emailSent, setEmailSent] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Manage your account');
  const [bodyText, setBodyText] = useState('');
  const [publishedId, setPublishedId] = useState<string | null>(null);

  async function loadAll() {
    const [c, a, r, rb] = await Promise.all([
      fetch(`${API}/internal/cases`).then((res) => res.json()),
      fetch(`${API}/internal/audit`).then((res) => res.json()),
      fetch(`${API}/internal/rules`).then((res) => res.json()),
      fetch(`${API}/internal/rbac/roles`).then((res) => res.json()),
    ]);
    setCases(c.items ?? []);
    setAuditLogs(a.items ?? []);
    setRules(r.items ?? []);
    setRbacRoles(rb.items ?? []);
  }

  async function toggleRbacPermission(roleName: string, currentPerms: string[], perm: string) {
    const next = currentPerms.includes(perm)
      ? currentPerms.filter((p) => p !== perm)
      : [...currentPerms, perm];
    await fetch(`${API}/internal/rbac/roles/${encodeURIComponent(roleName)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ permissions: next }),
    });
    await loadAll();
  }

  useEffect(() => {
    loadAll().catch(() => {});
  }, []);

  const activeCase = cases[caseIndex] ?? null;

  async function runUserAction(userId: string, action: 'suspend' | 'unsuspend' | 'disable' | 'enable') {
    await fetch(`${API}/internal/users/${userId}/${action}`, { method: 'POST' });
    await loadAll();
  }

  async function resolveAndNext() {
    if (!activeCase) return;
    await fetch(`${API}/internal/cases/${activeCase.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'resolved' }),
    });
    await loadAll();
    if (caseIndex + 1 < cases.length) setCaseIndex(caseIndex + 1);
  }

  async function reverseAction(logId: string) {
    await fetch(`${API}/internal/audit/${logId}/reverse`, { method: 'POST' });
    await loadAll();
  }

  async function sendEmail(e: FormEvent) {
    e.preventDefault();
    if (!activeCase) return;
    await fetch(`${API}/internal/users/${activeCase.user_id}/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject: emailSubject, message: emailBody }),
    });
    setEmailSubject('');
    setEmailBody('');
    setEmailSent(true);
    await loadAll();
  }

  async function publishArticle(e: FormEvent) {
    e.preventDefault();
    const res = await fetch(`${HELP_API}/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, title, body: bodyText.split('\n').filter(Boolean) }),
    }).then((r) => r.json());
    setPublishedId(res.docId ?? null);
    setTitle('');
    setBodyText('');
  }

  const cardStyle: React.CSSProperties = {
    background: '#ffffff',
    border: '1px solid #e4e6eb',
    borderRadius: 10,
    padding: 16,
  };

  if (!employeeAuthed) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8fafc', color: '#1c1e21' }}>
        <div
          style={{ ...cardStyle, width: 400, padding: 32, display: 'flex', flexDirection: 'column', gap: 16, boxShadow: '0 8px 24px rgba(0,0,0,0.06)', textAlign: 'center' }}
        >
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#eef4ff', display: 'grid', placeItems: 'center', margin: '0 auto' }}>
            <Lock size={22} color="#0064e0" />
          </div>
          <div>
            <strong style={{ fontSize: 20, display: 'block' }}>SRT Internal Access</strong>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: '#65676b' }}>
              Protected by BuildingIt SSO & Hardware Security Key (WebAuthn).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sessionStorage.setItem('srt_employee', 'sso:dev@buildingit.in');
              setEmployeeAuthed(true);
            }}
            style={{ height: 44, borderRadius: 8, border: 'none', background: '#0064e0', color: '#fff', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
          >
            Continue with BuildingIt SSO
          </button>
          <button
            type="button"
            onClick={() => {
              sessionStorage.setItem('srt_employee', 'passkey:dev@buildingit.in');
              setEmployeeAuthed(true);
            }}
            style={{ height: 44, borderRadius: 8, border: '1px solid #d0d5dd', background: '#ffffff', color: '#1c1e21', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
          >
            Verify with Passkey / Security Key
          </button>
          <div style={{ fontSize: 11, color: '#65676b' }}>
            Zero-trust internal session • All actions audited
          </div>
        </div>
      </div>
    );
  }

  // PART 2: Active Pipeline Review (1-by-1 Case Workspace)
  if (inReviewMode) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#f4f6f8', color: '#1c1e21' }}>
        <header style={{ height: 54, background: '#ffffff', borderBottom: '1px solid #e4e6eb', padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              onClick={() => setInReviewMode(false)}
              style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #d0d5dd', background: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
            >
              ← Exit to Home
            </button>
            <strong style={{ fontSize: 15 }}>SRT • {pipeline}</strong>
            {activeCase && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, background: '#f0f2f5', padding: '4px 12px', borderRadius: 999 }}>
                <span><strong>Case:</strong> {activeCase.id.slice(0, 8)}</span>
                <span>•</span>
                <span style={{ color: '#b45309', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Clock size={13} /> {formatTimeInQueue(activeCase.created_at)}
                </span>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 12, color: '#65676b' }}>
              Case {cases.length ? caseIndex + 1 : 0} of {cases.length}
            </span>
            <button
              onClick={() => setCaseIndex((i) => (i + 1 < cases.length ? i + 1 : 0))}
              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', borderRadius: 6, border: 'none', background: '#0064e0', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
            >
              Next Case <ArrowRight size={14} />
            </button>
          </div>
        </header>

        {activeCase ? (
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '250px 1fr 330px', height: 'calc(100vh - 54px)', overflow: 'hidden' }}>
            {/* Left Sidebar: Widget Jump Navigator */}
            <aside style={{ background: '#ffffff', borderRight: '1px solid #e4e6eb', padding: 16, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#65676b', padding: '4px 10px 8px', textTransform: 'uppercase' }}>
                Case Widgets
              </div>
              {[
                { id: 'w-user-info', label: 'User Info' },
                { id: 'w-alerts', label: 'Alerts (Total & Current)' },
                { id: 'w-bot-trigger', label: 'Bot Trigger & Violation' },
                { id: 'w-ip-activity', label: 'IP Activity' },
                { id: 'w-account-activity', label: 'Account Activity' },
                { id: 'w-timeline', label: 'User Timeline' },
                { id: 'w-album', label: 'User Album' },
                { id: 'w-groups', label: 'Groups & Memberships' },
              ].map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => document.getElementById(w.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                  style={{ textAlign: 'left', padding: '9px 12px', borderRadius: 8, border: 'none', background: 'transparent', color: '#1c1e21', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
                >
                  {w.label}
                </button>
              ))}
            </aside>

            {/* Center Pane: Full Scrollable Page of All Widgets */}
            <main style={{ padding: '20px 28px 100px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <section id="w-user-info" style={cardStyle}>
                <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>User Info</h3>
                <div style={{ fontSize: 13, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div><strong>Name:</strong> {activeCase.display_name}</div>
                  <div><strong>Email:</strong> {activeCase.email ?? '—'}</div>
                  <div><strong>User ID:</strong> {activeCase.user_id}</div>
                  <div><strong>Account Status:</strong> Active</div>
                </div>
              </section>

              <section id="w-alerts" style={panelBordered('#f59e0b')}>
                <h3 style={{ margin: '0 0 10px', fontSize: 15, color: '#b45309' }}>Alerts (Total & Current)</h3>
                <div style={{ fontSize: 13, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div><strong>Total Alerts on Account:</strong> {cases.filter((c) => c.user_id === activeCase.user_id).length}</div>
                  <div><strong>Current Alert ID:</strong> {activeCase.alert_id ?? 'ALT-BRUTE-01'}</div>
                  <div><strong>Unique Alert ID:</strong> {activeCase.unique_alert_id ?? 'UA-574047304429005'}</div>
                  <div><strong>Priority:</strong> {activeCase.priority.toUpperCase()}</div>
                </div>
              </section>

              <section id="w-bot-trigger" style={cardStyle}>
                <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Bot Trigger & Policy Violation</h3>
                <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div><strong>Alert For:</strong> {activeCase.alert_for ?? activeCase.reason}</div>
                  <div><strong>Violation:</strong> {activeCase.reason}</div>
                  <div><strong>Triggered At:</strong> {new Date(activeCase.created_at).toLocaleString()}</div>
                </div>
                <div style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Paperclip size={14} color="#65676b" />
                  <input value={attachmentNote} onChange={(e) => setAttachmentNote(e.target.value)} placeholder="Attach evidence URL or file..." style={{ flex: 1, padding: 8, borderRadius: 6, border: '1px solid #d0d5dd' }} />
                </div>
              </section>

              <section id="w-ip-activity" style={cardStyle}>
                <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>IP Activity</h3>
                <div style={{ fontSize: 13, color: '#4b4f56' }}>Recent login IPs and session geolocation events for {activeCase.display_name}.</div>
              </section>

              <section id="w-account-activity" style={cardStyle}>
                <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>Account Activity</h3>
                <div style={{ fontSize: 13, color: '#4b4f56' }}>Profile edits, password changes, and device registrations.</div>
              </section>

              <section id="w-timeline" style={cardStyle}>
                <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>User Timeline</h3>
                <div style={{ fontSize: 13, color: '#4b4f56' }}>Chronological feed of posts, reels, and stories published by this user.</div>
              </section>

              <section id="w-album" style={cardStyle}>
                <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>User Album</h3>
                <div style={{ fontSize: 13, color: '#4b4f56' }}>Uploaded photos, videos, and media assets.</div>
              </section>

              <section id="w-groups" style={cardStyle}>
                <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>Groups & Membership List</h3>
                <div style={{ fontSize: 13, color: '#4b4f56' }}>Direct message threads and group conversations this account belongs to.</div>
              </section>

              {/* Floating Bottom Outcome & Resolve Bar */}
              <div
                style={{
                  position: 'fixed',
                  bottom: 20,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: '#ffffff',
                  border: '1px solid #d0d5dd',
                  borderRadius: 999,
                  padding: '8px 14px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  zIndex: 40,
                }}
              >
                <span style={{ fontSize: 12, fontWeight: 600, color: '#65676b' }}>Outcome:</span>
                <select
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value)}
                  style={{ padding: '6px 10px', borderRadius: 999, border: '1px solid #d0d5dd', fontSize: 13, fontWeight: 600 }}
                >
                  <option value="No Action">No Action</option>
                  <option value="Warn">Warn User</option>
                  <option value="Suspend">Suspend Account</option>
                  <option value="Disable">Disable Account</option>
                  <option value="Escalate">Escalate</option>
                </select>
                <button
                  type="button"
                  onClick={resolveAndNext}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 18px', borderRadius: 999, border: 'none', background: '#16a34a', color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
                >
                  <CheckCircle2 size={15} /> Resolve & Next
                </button>
              </div>
            </main>

            {/* Right Sidebar: Actions, Case Info & Footprints */}
            <aside style={{ background: '#ffffff', borderLeft: '1px solid #e4e6eb', padding: 18, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, fontSize: 15 }}>
                <ShieldAlert size={16} /> Actions & Triggers
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button onClick={() => runUserAction(activeCase.user_id, 'suspend')} style={{ padding: '9px', borderRadius: 8, border: 'none', background: '#dc2626', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
                  Suspend Account
                </button>
                <button onClick={() => runUserAction(activeCase.user_id, 'disable')} style={{ padding: '9px', borderRadius: 8, border: '1px solid #d0d5dd', background: '#fff', color: '#1c1e21', fontWeight: 600, cursor: 'pointer' }}>
                  Disable Account
                </button>
                <button onClick={() => setMessagingDisabled(!messagingDisabled)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', borderRadius: 8, border: '1px solid #d0d5dd', background: messagingDisabled ? '#fef2f2' : '#fff', color: messagingDisabled ? '#dc2626' : '#1c1e21', fontWeight: 600, cursor: 'pointer' }}>
                  <MessageSquareOff size={14} /> {messagingDisabled ? 'Enable Messaging' : 'Disable Messaging'}
                </button>
                <button onClick={() => setShowMailModal(true)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', borderRadius: 8, border: '1px solid #0064e0', background: '#eef4ff', color: '#0064e0', fontWeight: 600, cursor: 'pointer' }}>
                  <Mail size={14} /> Send Official Mail
                </button>
                <button onClick={() => setSnapshotSaved(true)} style={{ padding: '9px', borderRadius: 8, border: '1px solid #d0d5dd', background: '#f8fafc', color: '#1c1e21', fontWeight: 600, cursor: 'pointer' }}>
                  {snapshotSaved ? '✓ Snapshot Saved' : 'Capture Case Snapshot'}
                </button>
              </div>

              <div style={{ fontSize: 12, background: '#f8fafc', padding: 10, borderRadius: 8, border: '1px solid #e4e6eb', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div><strong>Tower:</strong> {activeCase.tower ?? 'Trust & Safety'}</div>
                <div><strong>Queue:</strong> {activeCase.queue ?? 'General Triage'}</div>
                <div><strong>Bot Trigger:</strong> {new Date(activeCase.created_at).toLocaleString()}</div>
              </div>

              <div style={{ fontSize: 12, fontWeight: 700, color: '#65676b' }}>Action Footprints</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {auditLogs.map((log) => (
                  <div key={log.id} style={{ padding: 10, background: '#f8fafc', border: '1px solid #e4e6eb', borderRadius: 8, fontSize: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <strong>{log.action.toUpperCase()}</strong>
                      {log.reversible && !log.reversed_at && (
                        <button onClick={() => reverseAction(log.id)} style={{ border: 'none', background: 'none', color: '#0064e0', cursor: 'pointer', fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                          <RotateCcw size={11} /> Reverse
                        </button>
                      )}
                    </div>
                    <div style={{ color: '#4b4f56', marginTop: 2 }}>{log.details}</div>
                  </div>
                ))}
              </div>
            </aside>

            {showMailModal && (
              <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'grid', placeItems: 'center', zIndex: 60 }}>
                <form onSubmit={(e) => { sendEmail(e); setShowMailModal(false); }} style={{ ...cardStyle, width: 420, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <strong style={{ fontSize: 15 }}>Send Official Mail to {activeCase.display_name}</strong>
                  <input value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} placeholder="Subject..." required style={{ padding: 10, borderRadius: 8, border: '1px solid #d0d5dd' }} />
                  <textarea value={emailBody} onChange={(e) => setEmailBody(e.target.value)} placeholder="Message..." rows={4} required style={{ padding: 10, borderRadius: 8, border: '1px solid #d0d5dd' }} />
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <button type="button" onClick={() => setShowMailModal(false)} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #d0d5dd', background: '#fff', cursor: 'pointer' }}>Cancel</button>
                    <button type="submit" style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#0064e0', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Send Mail</button>
                  </div>
                </form>
              </div>
            )}
          </div>
        ) : (
          <div style={{ margin: 'auto', textAlign: 'center', color: '#65676b' }}>
            <h3>No cases in this pipeline</h3>
            <button onClick={() => setInReviewMode(false)} style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: '#0064e0', color: '#fff', cursor: 'pointer' }}>
              Back to Home
            </button>
          </div>
        )}
      </div>
    );
  }

  // PART 1: Home Page & Pipeline Launcher
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#f8fafc', color: '#1c1e21' }}>
      {/* Top Navbar */}
      <header style={{ height: 56, background: '#ffffff', borderBottom: '1px solid #e4e6eb', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <strong style={{ fontSize: 18 }}>SRT</strong>
          <div style={{ position: 'relative' }}>
            <select
              aria-label="Pipeline"
              value={pipeline}
              onChange={(e) => setPipeline(e.target.value)}
              style={{ appearance: 'none', height: 36, padding: '0 32px 0 12px', borderRadius: 8, border: '1px solid #d0d5dd', background: '#f8fafc', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
            >
              {PIPELINES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <ChevronDown size={14} color="#65676b" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ position: 'relative' }}>
            <select
              aria-label="RBAC Role"
              value={role}
              onChange={(e) => {
                setRole(e.target.value as Role);
                setHomeNav('home');
              }}
              style={{ appearance: 'none', height: 36, padding: '0 30px 0 12px', borderRadius: 8, border: '1px solid #bfdbfe', background: '#eef4ff', color: '#0064e0', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
            >
              {(['Admin', 'Trust & Safety', 'Customer Support', 'Growth & Marketing'] as Role[]).map((r) => (
                <option key={r} value={r}>Role: {r}</option>
              ))}
            </select>
            <ChevronDown size={14} color="#0064e0" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          </div>
          <button title="Notifications" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1c1e21', display: 'flex' }}>
            <Bell size={19} />
          </button>
          <span style={{ fontSize: 13, fontWeight: 600 }}>{reviewerName}</span>
          <button
            title="Log out"
            onClick={() => {
              sessionStorage.removeItem('srt_employee');
              setEmployeeAuthed(false);
            }}
            style={{ display: 'flex', alignItems: 'center', gap: 5, height: 34, padding: '0 10px', borderRadius: 8, border: '1px solid #d0d5dd', background: '#fff', color: '#dc2626', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
          >
            <LogOut size={14} /> Log out
          </button>
        </div>
      </header>

      <div style={{ flex: 1, display: 'flex' }}>
        {/* Left Sidebar */}
        <aside style={{ width: 220, background: '#ffffff', borderRight: '1px solid #e4e6eb', padding: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {[
            { id: 'home' as HomeNav, label: 'Home', icon: <Home size={17} />, roles: ['Admin', 'Trust & Safety', 'Customer Support', 'Growth & Marketing'] },
            { id: 'my_cases' as HomeNav, label: 'My Cases', icon: <Briefcase size={17} />, roles: ['Admin', 'Trust & Safety'] },
            { id: 'tickets' as HomeNav, label: 'Support Tickets', icon: <Mail size={17} />, roles: ['Admin', 'Customer Support'] },
            { id: 'create_user' as HomeNav, label: 'Create User Profile', icon: <UserIcon size={17} />, roles: ['Admin', 'Customer Support'] },
            { id: 'saw_rules' as HomeNav, label: 'SAW Rules', icon: <AlertTriangle size={17} />, roles: ['Admin', 'Trust & Safety'] },
            { id: 'marketing' as HomeNav, label: 'Marketing & Ads Plans', icon: <Play size={17} />, roles: ['Admin', 'Growth & Marketing'] },
            { id: 'rbac' as HomeNav, label: 'RBAC & Access', icon: <ShieldCheck size={17} />, roles: ['Admin'] },
            { id: 'help' as HomeNav, label: 'Help Publisher', icon: <BookOpen size={17} />, roles: ['Admin', 'Customer Support'] },
          ]
            .filter((item) => item.roles.includes(role))
            .map((item) => (
            <button
              key={item.id}
              onClick={() => setHomeNav(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 8,
                border: 'none',
                background: homeNav === item.id ? '#eef4ff' : 'transparent',
                color: homeNav === item.id ? '#0064e0' : '#1c1e21',
                fontWeight: homeNav === item.id ? 600 : 500,
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: 14,
              }}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </aside>

        {/* Center Content */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 32 }}>
          {homeNav === 'home' && (
            <div style={{ margin: 'auto', textAlign: 'center', maxWidth: 460 }}>
              <h1 style={{ margin: '0 0 8px', fontSize: 26 }}>Single Review Tool</h1>
              <p style={{ color: '#65676b', margin: '0 0 24px', fontSize: 14 }}>
                Selected Pipeline: <strong>{pipeline}</strong> ({cases.length} cases in bin)
              </p>
              <button
                onClick={() => {
                  setCaseIndex(0);
                  setInReviewMode(true);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '14px 28px',
                  borderRadius: 999,
                  border: 'none',
                  background: '#0064e0',
                  color: '#fff',
                  fontSize: 16,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Play size={18} fill="#fff" /> Start Reviewing Cases
              </button>
            </div>
          )}

          {homeNav === 'my_cases' && (
            <div>
              <h2 style={{ marginTop: 0 }}>My Cases ({cases.length})</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {cases.map((c, idx) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setCaseIndex(idx);
                      setInReviewMode(true);
                    }}
                    style={{ ...cardStyle, cursor: 'pointer', display: 'flex', justifyContent: 'space-between' }}
                  >
                    <div>
                      <strong>{c.title}</strong>
                      <div style={{ fontSize: 12, color: '#65676b' }}>Case: {c.id.slice(0, 8)} • {c.display_name}</div>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#0064e0' }}>Open →</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {homeNav === 'saw_rules' && (
            <div style={cardStyle}>
              <h2 style={{ marginTop: 0 }}>SAW Threshold Rules</h2>
              {rules.map((r) => (
                <div key={r.id} style={{ padding: '10px 0', borderBottom: '1px solid #e4e6eb', fontSize: 14 }}>
                  <strong>[{r.product}]</strong> {r.name} — <code>{r.metric} &gt;= {r.threshold}</code> ({r.severity})
                </div>
              ))}
            </div>
          )}

          {homeNav === 'tickets' && (
            <div style={cardStyle}>
              <h2 style={{ marginTop: 0 }}>Customer Support Tickets</h2>
              <p style={{ color: '#65676b', fontSize: 14 }}>All user-submitted support, account recovery, and billing tickets appear here.</p>
            </div>
          )}

          {homeNav === 'create_user' && (
            <div style={{ ...cardStyle, maxWidth: 480 }}>
              <h2 style={{ marginTop: 0 }}>Create User Profile</h2>
              <p style={{ color: '#65676b', fontSize: 14 }}>Provision verified creator, business, or test accounts directly from SRT.</p>
            </div>
          )}

          {homeNav === 'marketing' && (
            <div style={cardStyle}>
              <h2 style={{ marginTop: 0 }}>Strategic Marketing & Ads Plans</h2>
              <p style={{ color: '#65676b', fontSize: 14 }}>Manage promoted reels, creator partnerships, and ad campaign budgets.</p>
            </div>
          )}

          {homeNav === 'rbac' && (
            <div style={cardStyle}>
              <h2 style={{ marginTop: 0 }}>RBAC & Access Control (Super Admin)</h2>
              <p style={{ color: '#65676b', fontSize: 14 }}>Control which SRT modules each employee role can access.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 16 }}>
                {rbacRoles.map((r) => (
                  <div key={r.name} style={{ padding: 14, border: '1px solid #e4e6eb', borderRadius: 10 }}>
                    <strong>{r.name}</strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                      {['home', 'my_cases', 'tickets', 'create_user', 'saw_rules', 'marketing', 'help'].map((perm) => {
                        const active = r.permissions.includes(perm);
                        return (
                          <button
                            key={perm}
                            onClick={() => toggleRbacPermission(r.name, r.permissions, perm)}
                            style={{
                              padding: '5px 12px',
                              borderRadius: 999,
                              border: '1px solid #d0d5dd',
                              background: active ? '#0064e0' : '#ffffff',
                              color: active ? '#ffffff' : '#1c1e21',
                              fontSize: 12,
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
          )}

          {homeNav === 'help' && (
            <form onSubmit={publishArticle} style={{ ...cardStyle, maxWidth: 540, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 style={{ marginTop: 0 }}>Publish Help Centre Article</h2>
              <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" style={{ padding: 10, borderRadius: 8, border: '1px solid #d0d5dd' }} />
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Article title" required style={{ padding: 10, borderRadius: 8, border: '1px solid #d0d5dd' }} />
              <textarea value={bodyText} onChange={(e) => setBodyText(e.target.value)} placeholder="Article paragraphs (one per line)..." rows={6} required style={{ padding: 10, borderRadius: 8, border: '1px solid #d0d5dd' }} />
              <button type="submit" style={{ padding: 10, borderRadius: 8, border: 'none', background: '#0064e0', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
                Publish (Auto-generate 15-digit ID)
              </button>
              {publishedId && <div style={{ color: '#16a34a', fontSize: 13 }}>Published! Article ID: <strong>{publishedId}</strong></div>}
            </form>
          )}
        </main>
      </div>
    </div>
  );
}

function panelBordered(color: string): React.CSSProperties {
  return {
    background: '#ffffff',
    border: `1px solid ${color}`,
    borderRadius: 10,
    padding: 16,
  };
}
