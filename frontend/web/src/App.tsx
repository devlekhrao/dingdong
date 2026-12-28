import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Bell,
  Compass,
  Film,
  Home,
  Image as ImageIcon,
  MessageCircle,
  Phone,
  Plus,
  PlusSquare,
  Radio,
  RefreshCw,
  Search,
  Send,
  Settings,
  Timer,
  User as UserIcon,
  Video,
} from 'lucide-react';
import { api, type Conversation, type Message, type User } from './lib/api';
import { AuthView } from './components/AuthView';
import { CallModal } from './components/CallModal';
import { CreateModal } from './components/CreateModal';
import { DingDongLogo } from './components/DingDongLogo';
import { FeedView } from './components/FeedView';
import { LiveView } from './components/LiveView';
import { MediaAsset } from './components/MediaAsset';
import { NotificationsView } from './components/NotificationsView';
import { ProfileView } from './components/ProfileView';
import { SearchView } from './components/SearchView';
import { SettingsView } from './components/SettingsView';

interface SearchUser {
  id: string;
  display_name: string;
  email: string | null;
}

type Tab = 'home' | 'search' | 'explore' | 'reels' | 'live' | 'messages' | 'notifications' | 'profile' | 'settings';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [tab, setTab] = useState<Tab>('home');
  const [profileUserId, setProfileUserId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [viewOnce, setViewOnce] = useState(false);
  const [ttlSeconds, setTtlSeconds] = useState<number | null>(null);
  const [callMode, setCallMode] = useState<'audio' | 'video' | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchUser[]>([]);
  const [creatingChat, setCreatingChat] = useState(false);
  const [newChatTitle, setNewChatTitle] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function loadConversations() {
    const res = await api.get<{ items: Conversation[] }>('/conversations');
    setConversations(res.items);
  }

  async function loadMessages(convId: string) {
    const res = await api.get<{ items: Message[] }>(`/conversations/${convId}/messages`);
    setMessages(res.items.slice().reverse());
  }

  useEffect(() => {
    if (!user) return;
    loadConversations();
    const ws = api.connectWs((evt) => {
      if (evt.type === 'new_message' && activeConv) {
        loadMessages(activeConv.id);
        loadConversations();
      }
    });
    return () => ws?.close();
  }, [user, activeConv?.id]);

  useEffect(() => {
    if (!user || !searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const t = setTimeout(async () => {
      const res = await api.get<{ items: SearchUser[] }>(
        `/users/search?q=${encodeURIComponent(searchQuery.trim())}`,
      );
      setSearchResults(res.items);
    }, 250);
    return () => clearTimeout(t);
  }, [searchQuery, user]);

  if (!user) {
    return <AuthView onAuthenticated={setUser} />;
  }

  async function startDirectChat(target: SearchUser) {
    const conv = await api.post<Conversation>('/conversations', {
      type: 'direct',
      title: target.display_name,
      memberIds: [target.id],
    });
    setSearchQuery('');
    setSearchResults([]);
    await loadConversations();
    setActiveConv(conv);
    await loadMessages(conv.id);
  }

  async function handleCreateChat(e: FormEvent) {
    e.preventDefault();
    if (!user || !newChatTitle.trim()) return;
    const conv = await api.post<Conversation>('/conversations', {
      type: 'group',
      title: newChatTitle.trim(),
      memberIds: [user.id],
    });
    setNewChatTitle('');
    setCreatingChat(false);
    await loadConversations();
    setActiveConv(conv);
    await loadMessages(conv.id);
  }

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!activeConv || !text.trim()) return;
    const body = text.trim();
    setText('');
    await api.post(`/conversations/${activeConv.id}/messages`, {
      kind: 'text',
      body,
      viewOnce,
      ...(ttlSeconds ? { ttlSeconds } : {}),
    });
    await loadMessages(activeConv.id);
    await loadConversations();
  }

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !activeConv) return;
    const ext = file.name.split('.').pop() || 'bin';
    const kind = file.type.startsWith('video/') ? 'video' : 'image';

    const { key, uploadUrl } = await api.post<{ key: string; uploadUrl: string }>('/media/presign', {
      contentType: file.type || 'application/octet-stream',
      ext,
    });

    await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
      body: file,
    });

    await api.post(`/conversations/${activeConv.id}/messages`, {
      kind,
      mediaKey: key,
      mediaMime: file.type,
      viewOnce,
      ...(ttlSeconds ? { ttlSeconds } : {}),
    });
    e.target.value = '';
    await loadMessages(activeConv.id);
    await loadConversations();
  }

  const navItems: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'Home', icon: <Home size={22} /> },
    { id: 'search', label: 'Search', icon: <Search size={22} /> },
    { id: 'explore', label: 'Explore', icon: <Compass size={22} /> },
    { id: 'reels', label: 'Reels', icon: <Film size={22} /> },
    { id: 'live', label: 'Live', icon: <Radio size={22} /> },
    { id: 'messages', label: 'Messages', icon: <MessageCircle size={22} /> },
    { id: 'profile', label: 'Profile', icon: <UserIcon size={22} /> },
  ];

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#000', color: '#f5f5f5' }}>
      {/* Instagram Left Navigation Rail */}
      <nav style={{ width: 220, borderRight: '1px solid #262626', padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ padding: '8px 12px 20px' }}>
          <DingDongLogo size={26} />
        </div>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              if (item.id === 'profile') setProfileUserId(user.id);
              setTab(item.id);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '12px',
              borderRadius: 10,
              border: 'none',
              background: tab === item.id ? '#1a1a1a' : 'transparent',
              color: '#f5f5f5',
              fontWeight: tab === item.id ? 700 : 400,
              fontSize: 15,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <button
          onClick={() => setTab('settings')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '12px',
            borderRadius: 10,
            border: 'none',
            background: tab === 'settings' ? '#1a1a1a' : 'transparent',
            color: '#f5f5f5',
            fontWeight: tab === 'settings' ? 700 : 400,
            fontSize: 15,
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <Settings size={22} />
          Settings
        </button>
      </nav>

      {/* Main Content */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', position: 'relative' }}>
        {/* Floating Create & Notifications */}
        <div
          style={{
            position: 'fixed',
            top: 16,
            right: 24,
            zIndex: 40,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: 'rgba(26, 26, 26, 0.85)',
            backdropFilter: 'blur(8px)',
            padding: '8px 14px',
            borderRadius: 24,
            border: '1px solid #262626',
          }}
        >
          <button
            onClick={() => setShowCreate(true)}
            title="Create Post, Reel, or Story"
            style={{ background: 'none', border: 'none', color: '#f5f5f5', cursor: 'pointer', display: 'flex' }}
          >
            <PlusSquare size={22} />
          </button>
          <button
            onClick={() => setTab('notifications')}
            title="Notifications"
            style={{ background: 'none', border: 'none', color: tab === 'notifications' ? '#0095f6' : '#f5f5f5', cursor: 'pointer', display: 'flex' }}
          >
            <Bell size={22} />
          </button>
        </div>
        {(tab === 'home' || tab === 'explore' || tab === 'reels') && (
          <FeedView
            mode={tab}
            refreshKey={refreshKey}
            onOpenProfile={(uid) => {
              setProfileUserId(uid);
              setTab('profile');
            }}
          />
        )}

        {tab === 'search' && (
          <SearchView
            onOpenProfile={(uid) => {
              setProfileUserId(uid);
              setTab('profile');
            }}
            onMessageUser={(u) => {
              setTab('messages');
              startDirectChat(u);
            }}
          />
        )}

        {tab === 'settings' && (
          <SettingsView
            user={user}
            onUserUpdated={setUser}
            onLogout={() => {
              api.accessToken = null;
              api.refreshToken = null;
              setUser(null);
            }}
          />
        )}

        {tab === 'live' && <LiveView />}

        {tab === 'notifications' && <NotificationsView />}

        {tab === 'profile' && (
          <ProfileView userId={profileUserId ?? user.id} currentUserId={user.id} />
        )}

        {tab === 'messages' && (
          <div style={{ display: 'flex', flex: 1, height: '100%' }}>
            <aside style={{ width: 320, borderRight: '1px solid #262626', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>Messages</strong>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => setCreatingChat(!creatingChat)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                    <Plus size={20} />
                  </button>
                  <button onClick={loadConversations} style={{ background: 'none', border: 'none', color: '#a8a8a8', cursor: 'pointer' }}>
                    <RefreshCw size={18} />
                  </button>
                </div>
              </div>

              <div style={{ padding: '0 14px 12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#262626', borderRadius: 10, padding: '8px 12px' }}>
                  <Search size={16} color="#a8a8a8" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search users..."
                    style={{ flex: 1, background: 'none', border: 'none', color: '#fff', outline: 'none', fontSize: 14 }}
                  />
                </div>
              </div>

              {creatingChat && (
                <form onSubmit={handleCreateChat} style={{ padding: '0 14px 12px', display: 'flex', gap: 8 }}>
                  <input
                    value={newChatTitle}
                    onChange={(e) => setNewChatTitle(e.target.value)}
                    placeholder="Group name..."
                    style={{ flex: 1, padding: 8, borderRadius: 8, border: 'none', background: '#262626', color: '#fff' }}
                  />
                  <button type="submit" style={{ padding: '8px 12px', borderRadius: 8, border: 'none', background: '#0095f6', color: '#fff', cursor: 'pointer' }}>
                    Create
                  </button>
                </form>
              )}

              <div style={{ flex: 1, overflowY: 'auto' }}>
                {searchResults.map((u) => (
                  <div
                    key={u.id}
                    onClick={() => startDirectChat(u)}
                    style={{ padding: '10px 16px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #1a1a1a' }}
                  >
                    <span>{u.display_name}</span>
                    <span style={{ fontSize: 12, color: '#0095f6' }}>Message</span>
                  </div>
                ))}
                {conversations.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setActiveConv(c);
                      loadMessages(c.id);
                    }}
                    style={{
                      padding: '12px 16px',
                      cursor: 'pointer',
                      background: activeConv?.id === c.id ? '#1a1a1a' : 'transparent',
                    }}
                  >
                    <div style={{ fontWeight: 600 }}>{c.title ?? 'Direct Chat'}</div>
                    <div style={{ fontSize: 13, color: '#a8a8a8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {c.last_message ?? 'No messages yet'}
                    </div>
                  </div>
                ))}
              </div>
            </aside>

            <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              {activeConv ? (
                <>
                  <header style={{ padding: '14px 20px', borderBottom: '1px solid #262626', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{activeConv.title ?? 'Direct Chat'}</strong>
                    <div style={{ display: 'flex', gap: 16 }}>
                      <button onClick={() => setCallMode('audio')} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                        <Phone size={20} />
                      </button>
                      <button onClick={() => setCallMode('video')} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                        <Video size={22} />
                      </button>
                    </div>
                  </header>

                  <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {messages.map((m) => {
                      const isMine = m.sender_id === user.id;
                      return (
                        <div
                          key={m.id}
                          style={{
                            alignSelf: isMine ? 'flex-end' : 'flex-start',
                            background: isMine ? '#3797f0' : '#262626',
                            padding: '10px 14px',
                            borderRadius: 18,
                            maxWidth: '65%',
                          }}
                        >
                          {m.body && <div>{m.body}</div>}
                          {m.media_key && (
                            <MediaAsset
                              mediaKey={m.media_key}
                              mime={m.kind === 'video' ? 'video/mp4' : 'image/jpeg'}
                              style={{ maxWidth: 260, borderRadius: 12, marginTop: 4 }}
                            />
                          )}
                          {(m.view_once || m.ttl_seconds) && (
                            <div style={{ fontSize: 11, color: '#e0e0e0', marginTop: 4 }}>
                              {m.view_once ? '1x View Once ' : ''}
                              {m.ttl_seconds ? `• TTL ${m.ttl_seconds}s` : ''}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <form onSubmit={handleSend} style={{ margin: 16, padding: '8px 14px', borderRadius: 24, border: '1px solid #262626', display: 'flex', gap: 10, alignItems: 'center' }}>
                    <input ref={fileInputRef} type="file" accept="image/*,video/*" onChange={handleFileUpload} style={{ display: 'none' }} />
                    <button type="button" onClick={() => fileInputRef.current?.click()} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                      <ImageIcon size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewOnce(!viewOnce)}
                      style={{ padding: '4px 8px', borderRadius: 12, border: 'none', background: viewOnce ? '#0095f6' : '#262626', color: '#fff', cursor: 'pointer', fontSize: 12 }}
                    >
                      1x
                    </button>
                    <button
                      type="button"
                      onClick={() => setTtlSeconds(ttlSeconds ? null : 30)}
                      style={{ padding: '4px 8px', borderRadius: 12, border: 'none', background: ttlSeconds ? '#0095f6' : '#262626', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}
                    >
                      <Timer size={14} />
                      {ttlSeconds ? `${ttlSeconds}s` : ''}
                    </button>
                    <input
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Message..."
                      style={{ flex: 1, background: 'none', border: 'none', color: '#fff', outline: 'none', fontSize: 14 }}
                    />
                    <button type="submit" style={{ background: 'none', border: 'none', color: '#0095f6', cursor: 'pointer' }}>
                      <Send size={18} />
                    </button>
                  </form>
                </>
              ) : (
                <div style={{ flex: 1, display: 'grid', placeItems: 'center', color: '#a8a8a8' }}>
                  Search for a user or select a conversation
                </div>
              )}
            </main>
          </div>
        )}
      </div>

      {showCreate && (
        <CreateModal
          onClose={() => setShowCreate(false)}
          onCreated={() => setRefreshKey((k) => k + 1)}
        />
      )}

      {callMode && activeConv && (
        <CallModal
          conversationId={activeConv.id}
          videoEnabled={callMode === 'video'}
          onClose={() => setCallMode(null)}
        />
      )}
    </div>
  );
}
