import { useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Compass, KeyRound, LifeBuoy, Lock, MessageSquareWarning, Search, User } from 'lucide-react';
import { DingDongLogo } from './DingDongLogo';

export type HelpTopic = 'contact-info' | 'privacy' | 'terms' | 'cookies' | 'learn-more' | 'forgot';

const ARTICLES: Record<HelpTopic, { docId: string; title: string; body: string[] }> = {
  'contact-info': {
    docId: '574047304429005',
    title: 'About why dingdong asks for your email address or mobile phone number',
    body: [
      'When you add an email address or mobile phone number to your dingdong account, dingdong may use them to help you log in, receive notifications or keep your account secure.',
      'How dingdong uses your phone number or email address:',
      '• Helps you log in: If you forget your password, you\'ll need an updated mobile number or email address to reset it.',
      '• Sends you text messages (SMS) or email notifications for updates about recent activity on your account and account safety, including two-factor authentication and email alerts for account information changes. You can opt out of non-security notifications at any time.',
      '• Connects you to other people and content on our platforms, including using your contacts to recommend accounts to follow.',
      '• Provides and improves features and ads for you and others.',
      'Why dingdong may ask you to confirm your mobile phone number or email address:',
      '• You previously added your mobile number or email address but did not finish confirming it.',
      '• Time has passed since you last added or updated your mobile number or email address.',
      '• You haven\'t added one yet, and we want to show you how.',
      'Note: Mobile phone numbers and email addresses are always private on your dingdong profile. We don\'t ever sell personal information, including your mobile number or email address, to anyone.',
    ],
  },
  privacy: {
    docId: '839201948572103',
    title: 'dingdong Privacy Policy',
    body: [
      'This Privacy Policy describes how dingdong (a product of BuildingIt) collects, uses, and protects your information when you use our messaging, calling, and social features.',
      '• Information you provide: Account details, messages, stories, posts, reels, and call metadata.',
      '• Ephemeral media: View-once and TTL messages are automatically removed after expiry.',
      '• Control: You can update your profile, bio, or delete your account anytime in Settings.',
    ],
  },
  terms: {
    docId: '492018475610294',
    title: 'dingdong Terms of Use',
    body: [
      'By creating a dingdong account, you agree to use the service respectfully and in compliance with applicable laws.',
      '• You are responsible for the content you share in posts, stories, reels, live streams, and direct messages.',
      '• Do not use dingdong for spam, harassment, or unauthorized automated scraping.',
    ],
  },
  cookies: {
    docId: '619482730591827',
    title: 'dingdong Cookies Policy',
    body: [
      'We use essential cookies and local storage to keep you signed in, remember your language preference, and store recent search history locally on your device.',
    ],
  },
  'learn-more': {
    docId: '928374650192834',
    title: 'Contact Uploading and Non-Users',
    body: [
      'People who use dingdong may choose to share or search contact information so they can start direct messages or calls with people they know.',
    ],
  },
  forgot: {
    docId: '746291038475612',
    title: 'Login, Recovery & Password Reset',
    body: [
      'If you forgot your password, you can reset it using the email address or phone number linked to your dingdong account.',
      '• Make sure you enter the exact email address you used when registering.',
    ],
  },
};

const SIDEBAR_GROUPS: Array<{
  id: string;
  label: string;
  icon: React.ReactNode;
  items: Array<{ topic: HelpTopic; label: string }>;
}> = [
  {
    id: 'features',
    label: 'dingdong features',
    icon: <Compass size={22} color="#1c1e21" />,
    items: [
      { topic: 'learn-more', label: 'Contact Uploading & Non-Users' },
    ],
  },
  {
    id: 'login',
    label: 'Login, recovery and security',
    icon: <KeyRound size={22} color="#1c1e21" />,
    items: [
      { topic: 'forgot', label: 'Password Reset & Recovery' },
    ],
  },
  {
    id: 'account',
    label: 'Manage your account',
    icon: <User size={22} color="#1c1e21" />,
    items: [
      { topic: 'contact-info', label: 'Why we ask for email or phone' },
    ],
  },
  {
    id: 'safety',
    label: 'Staying safe',
    icon: <LifeBuoy size={22} color="#1c1e21" />,
    items: [
      { topic: 'cookies', label: 'Cookies & Device Safety' },
    ],
  },
  {
    id: 'privacy',
    label: 'Privacy and reporting',
    icon: <Lock size={22} color="#1c1e21" />,
    items: [
      { topic: 'privacy', label: 'Privacy Policy' },
    ],
  },
  {
    id: 'terms',
    label: 'Terms and policies',
    icon: <MessageSquareWarning size={22} color="#1c1e21" />,
    items: [
      { topic: 'terms', label: 'Terms of Use' },
    ],
  },
];

export function HelpCenterView({
  initialTopic,
  onBack,
}: {
  initialTopic: HelpTopic;
  onBack: () => void;
}) {
  const [topic, setTopic] = useState<HelpTopic>(initialTopic);
  const [query, setQuery] = useState('');
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    account: true,
    features: true,
    login: true,
    safety: true,
    privacy: true,
    terms: true,
  });

  const article = ARTICLES[topic];
  if (typeof window !== 'undefined') {
    window.history.replaceState(null, '', `#/help/${article.docId}`);
  }
  const filteredGroups = query.trim()
    ? SIDEBAR_GROUPS.filter(
        (g) =>
          g.label.toLowerCase().includes(query.toLowerCase()) ||
          g.items.some((i) => i.label.toLowerCase().includes(query.toLowerCase())),
      )
    : SIDEBAR_GROUPS;

  function toggleGroup(id: string) {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div style={{ minHeight: '100vh', background: '#ffffff', color: '#1c1e21', display: 'flex', flexDirection: 'column' }}>
      {/* Top Bar */}
      <header style={{ height: 60, borderBottom: '1px solid #e4e6eb', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, background: '#ffffff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button
            type="button"
            aria-label="Back"
            onClick={onBack}
            style={{ width: 36, height: 36, borderRadius: '50%', background: '#f0f2f5', border: 'none', color: '#1c1e21', cursor: 'pointer', display: 'grid', placeItems: 'center' }}
          >
            <ArrowLeft size={18} />
          </button>
          <DingDongLogo size={42} showText={false} />
          <strong style={{ fontSize: 20, color: '#1c1e21' }}>Help Centre</strong>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f0f2f5', border: '1px solid #e4e6eb', borderRadius: 20, padding: '8px 14px', width: 320 }}>
          <Search size={15} color="#65676b" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help articles..."
            style={{ flex: 1, background: 'none', border: 'none', color: '#1c1e21', outline: 'none', fontSize: 14 }}
          />
        </div>
      </header>

      {/* Main Layout */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '300px 1fr', width: '100%' }}>
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 4, borderRight: '1px solid #e4e6eb', padding: '20px 14px', background: '#ffffff' }}>
          {filteredGroups.map((group) => {
            const isOpen = Boolean(openGroups[group.id]);
            return (
              <div key={group.id} style={{ display: 'flex', flexDirection: 'column' }}>
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    textAlign: 'left',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: 'none',
                    background: 'transparent',
                    color: '#1c1e21',
                    fontWeight: 600,
                    fontSize: 15,
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {group.icon}
                    {group.label}
                  </span>
                  {isOpen ? <ChevronUp size={16} color="#65676b" /> : <ChevronDown size={16} color="#65676b" />}
                </button>

                {isOpen && (
                  <div style={{ display: 'flex', flexDirection: 'column', paddingLeft: 32, gap: 2, marginBottom: 4 }}>
                    {group.items.map((item) => (
                      <button
                        key={item.topic}
                        type="button"
                        onClick={() => setTopic(item.topic)}
                        style={{
                          textAlign: 'left',
                          padding: '8px 12px',
                          borderRadius: 8,
                          border: 'none',
                          background: topic === item.topic ? '#f0f2f5' : 'transparent',
                          color: topic === item.topic ? '#0064e0' : '#4b4f56',
                          fontWeight: topic === item.topic ? 600 : 400,
                          fontSize: 13,
                          cursor: 'pointer',
                        }}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </aside>

        <main style={{ padding: '36px 48px', maxWidth: 760, background: '#ffffff' }}>
          <h1 style={{ marginTop: 0, fontSize: 24, fontWeight: 700, lineHeight: 1.3, color: '#1c1e21' }}>
            {article.title}
          </h1>
          <div style={{ fontSize: 12, color: '#65676b', marginTop: 4 }}>
            Article ID: {article.docId}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 20, fontSize: 15, lineHeight: 1.65, color: '#1c1e21' }}>
            {article.body.map((p, i) => (
              <p key={i} style={{ margin: 0 }}>{p}</p>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
