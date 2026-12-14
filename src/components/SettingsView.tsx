'use client';

import React, { useState } from 'react';
<<<<<<< HEAD
import { Profile, UserSettings } from '@/types/dingdong';
=======
import { Profile } from '@/types/dingdong';
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  Search,
  User,
  KeyRound,
  Lock,
  MessageSquare,
  Bell,
  Keyboard,
  ArrowLeft,
  ShieldCheck,
  LogOut,
  Check,
  Loader2,
} from 'lucide-react';

interface SettingsViewProps {
  currentUser: Profile;
<<<<<<< HEAD
  settings: UserSettings;
  onUpdateSettings: (partial: Partial<UserSettings>) => Promise<void> | void;
=======
  e2eeEnabled: boolean;
  onToggleE2ee: (enabled: boolean) => void;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  onProfileUpdated: (updated: Profile) => void;
  onSignOut: () => void;
  onBack: () => void;
}

type SettingsSection =
<<<<<<< HEAD
=======
  | 'main'
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  | 'profile'
  | 'account'
  | 'privacy'
  | 'chats'
  | 'notifications'
  | 'shortcuts';

export default function SettingsView({
  currentUser,
<<<<<<< HEAD
  settings,
  onUpdateSettings,
=======
  e2eeEnabled,
  onToggleE2ee,
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  onProfileUpdated,
  onSignOut,
  onBack,
}: SettingsViewProps) {
<<<<<<< HEAD
  const [section, setSection] = useState<SettingsSection>('profile');
=======
  const [section, setSection] = useState<Exclude<SettingsSection, 'main'>>('profile');
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  const [search, setSearch] = useState('');
  const [displayName, setDisplayName] = useState(currentUser.display_name);
  const [statusText, setStatusText] = useState(currentUser.status_text);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
<<<<<<< HEAD
  const [uploadError, setUploadError] = useState<string | null>(null);
=======

  const [showOnline, setShowOnline] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);
  const [enterToSend, setEnterToSend] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [desktopAlerts, setDesktopAlerts] = useState(true);
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || saving) return;
    setSaving(true);
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('profiles')
          .update({
            display_name: displayName.trim(),
            status_text: statusText.trim() || 'Hey there! I am using Dingdong.',
          })
          .eq('id', currentUser.id)
          .select()
          .single();

        if (!error && data) {
          onProfileUpdated(data as Profile);
        }
      } else {
        onProfileUpdated({
          ...currentUser,
          display_name: displayName.trim(),
          status_text: statusText.trim(),
        });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const items = [
    {
      id: 'profile' as const,
      title: 'Profile',
      subtitle: 'Name, profile picture, status',
      icon: User,
    },
    {
      id: 'account' as const,
      title: 'Account',
<<<<<<< HEAD
      subtitle: 'Account ID, phone, public key',
=======
      subtitle: 'Security notifications, account info',
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
      icon: KeyRound,
    },
    {
      id: 'privacy' as const,
      title: 'Privacy',
<<<<<<< HEAD
      subtitle: 'End-to-end encryption, online status, read receipts',
=======
      subtitle: 'End-to-end encryption, last seen, read receipts',
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
      icon: Lock,
    },
    {
      id: 'chats' as const,
      title: 'Chats',
<<<<<<< HEAD
      subtitle: 'Theme, enter key behavior',
=======
      subtitle: 'Theme, wallpaper, chat settings',
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
      icon: MessageSquare,
    },
    {
      id: 'notifications' as const,
      title: 'Notifications',
<<<<<<< HEAD
      subtitle: 'Message sounds, desktop alerts',
=======
      subtitle: 'Messages, groups, calls, sounds',
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
      icon: Bell,
    },
    {
      id: 'shortcuts' as const,
      title: 'Keyboard shortcuts',
      subtitle: 'Quick actions',
      icon: Keyboard,
    },
  ].filter(
    (item) =>
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(search.toLowerCase())
  );

  return (
<<<<<<< HEAD
    <div className="flex-1 flex flex-col md:flex-row h-full bg-[var(--bg-app)] text-[var(--text-primary)] overflow-hidden">
      {/* Left Settings Sidebar */}
      <aside className="w-full md:w-80 max-h-[42vh] md:max-h-none bg-[var(--bg-sidebar)] border-b md:border-b-0 md:border-r border-[var(--border-subtle)] flex flex-col shrink-0 overflow-y-auto">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="md:hidden p-1.5 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
=======
    <div className="flex-1 flex flex-col md:flex-row h-full bg-black text-white overflow-hidden">
      {/* Left Settings Sidebar */}
      <aside className="w-full md:w-80 max-h-[42vh] md:max-h-none bg-[#111318] border-b md:border-b-0 md:border-r border-[#232631] flex flex-col shrink-0 overflow-y-auto">
        <div className="px-5 py-4 border-b border-[#232631]">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="md:hidden p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-[#18181B] cursor-pointer"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              title="Back to Chats"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold">Settings</h1>
          </div>
          <div className="relative mt-3">
<<<<<<< HEAD
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
=======
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search settings"
<<<<<<< HEAD
              className="w-full pl-10 pr-4 py-2 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none"
=======
              className="w-full pl-10 pr-4 py-2 rounded-full bg-[#18181B] border border-[#27272A] text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
            />
          </div>
        </div>

        <div className="p-3 space-y-1 flex-1">
          {items.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`w-full py-3 px-3 flex items-center gap-3.5 rounded-xl transition text-left cursor-pointer ${
                  active
<<<<<<< HEAD
                    ? 'bg-zinc-800/80 text-white'
                    : 'text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
=======
                    ? 'bg-white text-black'
                    : 'text-zinc-300 hover:bg-[#18181B]'
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                }`}
              >
                <Icon
                  className={`w-5 h-5 shrink-0 ${
<<<<<<< HEAD
                    active ? 'text-white' : 'text-[var(--text-muted)]'
=======
                    active ? 'text-black' : 'text-zinc-400'
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium">{item.title}</p>
                  <p
                    className={`text-xs truncate ${
<<<<<<< HEAD
                      active ? 'text-white/80' : 'text-[var(--text-muted)]'
=======
                      active ? 'text-zinc-700' : 'text-zinc-500'
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                    }`}
                  >
                    {item.subtitle}
                  </p>
                </div>
              </button>
            );
          })}

          <button
            onClick={onSignOut}
<<<<<<< HEAD
            className="w-full py-3 px-3 flex items-center gap-3.5 hover:bg-[var(--bg-hover)] rounded-xl transition text-left text-red-400 cursor-pointer mt-2"
=======
            className="w-full py-3 px-3 flex items-center gap-3.5 hover:bg-[#18181B] rounded-xl transition text-left text-red-400 cursor-pointer mt-2"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-sm font-medium">Log out</p>
<<<<<<< HEAD
              <p className="text-xs text-[var(--text-muted)]">
                Sign out of Dingdong
              </p>
=======
              <p className="text-xs text-zinc-500">Sign out of Dingdong</p>
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
            </div>
          </button>
        </div>
      </aside>

      {/* Right Settings Content Pane */}
      <div className="flex-1 overflow-y-auto p-6 md:p-10">
        <div className="max-w-xl space-y-6">
<<<<<<< HEAD
          <h2 className="text-xl font-bold capitalize border-b border-[var(--border-subtle)] pb-3">
            {section}
          </h2>

          {section === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="flex items-center gap-4">
                {currentUser.avatar_url ? (
                  <img
                    src={currentUser.avatar_url}
                    alt={currentUser.display_name}
                    className="w-16 h-16 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] text-2xl font-bold shrink-0">
                    <User className="w-7 h-7 text-[var(--text-muted)]" />
                  </div>
                )}
                <label className="px-4 py-2 rounded-full bg-white text-black text-xs font-semibold hover:bg-zinc-200 cursor-pointer transition">
                  Change Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      setUploadError(null);
                      const file = e.target.files?.[0];
                      if (!file || !isSupabaseConfigured) return;
                      if (file.size > 5 * 1024 * 1024) {
                        setUploadError('Avatar must be smaller than 5 MB.');
                        return;
                      }
                      const ext = file.name.split('.').pop() || 'png';
                      const path = `avatars/${currentUser.id}-${Date.now()}.${ext}`;
                      const { error } = await supabase.storage
                        .from('dingdong-media')
                        .upload(path, file);
                      if (error) {
                        setUploadError(error.message);
                        return;
                      }
                      const { data: urlData } = supabase.storage
                        .from('dingdong-media')
                        .getPublicUrl(path);
                      const { data: updated } = await supabase
                        .from('profiles')
                        .update({ avatar_url: urlData.publicUrl })
                        .eq('id', currentUser.id)
                        .select()
                        .single();
                      if (updated) onProfileUpdated(updated as Profile);
                    }}
                  />
                </label>
              </div>

              {uploadError && (
                <p className="text-xs text-red-400">{uploadError}</p>
              )}

              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  About / Status
                </label>
                <input
                  type="text"
                  value={statusText}
                  onChange={(e) => setStatusText(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-zinc-500"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-sm flex items-center gap-2 cursor-pointer transition"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : saved ? (
                  <>
                    <Check className="w-4 h-4" /> Saved
                  </>
                ) : (
                  'Save Profile'
                )}
              </button>
            </form>
          )}

          {section === 'privacy' && (
            <div className="divide-y divide-[var(--border-subtle)]">
              <div className="py-4 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-zinc-300 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">
                      End-to-End Encryption (ECDH P-256 + AES-GCM)
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Encrypts 1:1 text messages with keys stored only on your device.
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.e2ee_enabled}
                  onChange={(e) =>
                    onUpdateSettings({ e2ee_enabled: e.target.checked })
                  }
                  className="w-4 h-4 accent-white cursor-pointer"
                />
              </div>
              <div className="py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Last seen &amp; online</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Share your live online status with contacts
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.show_online}
                  onChange={(e) =>
                    onUpdateSettings({ show_online: e.target.checked })
                  }
                  className="w-4 h-4 accent-white cursor-pointer"
                />
              </div>
              <div className="py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Read receipts</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Show blue ticks when messages are read
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.read_receipts}
                  onChange={(e) =>
                    onUpdateSettings({ read_receipts: e.target.checked })
                  }
                  className="w-4 h-4 accent-white cursor-pointer"
                />
              </div>
            </div>
          )}

          {section === 'account' && (
            <div className="space-y-3 text-sm">
              <p>
                <span className="text-[var(--text-muted)]">Account ID:</span>{' '}
                <code className="text-xs bg-[var(--bg-elevated)] px-2 py-0.5 rounded">
                  {currentUser.id}
                </code>
              </p>
              <p>
                <span className="text-[var(--text-muted)]">Phone:</span>{' '}
                {currentUser.phone || 'Not linked'}
              </p>
              <p>
                <span className="text-[var(--text-muted)]">Email:</span>{' '}
                {currentUser.email || 'Not linked'}
              </p>
              <p>
                <span className="text-[var(--text-muted)]">E2EE Identity Key:</span>{' '}
                {currentUser.public_key ? (
                  <span className="text-zinc-300 text-xs font-medium">
                    Active (ECDH P-256 published)
                  </span>
                ) : (
                  <span className="text-amber-400 text-xs">Not generated</span>
                )}
              </p>
            </div>
          )}

          {section === 'chats' && (
            <div className="divide-y divide-[var(--border-subtle)]">
              <div className="py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Theme</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Switch between Dark and Light mode
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ theme: 'dark' })}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition ${
                      settings.theme === 'dark'
                        ? 'bg-white text-black'
                        : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    Dark
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ theme: 'light' })}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition ${
                      settings.theme === 'light'
                        ? 'bg-white text-black'
                        : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    Light
                  </button>
                </div>
              </div>
              <div className="py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Enter is send</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Press Enter to send (Shift+Enter for new line)
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.enter_to_send}
                  onChange={(e) =>
                    onUpdateSettings({ enter_to_send: e.target.checked })
                  }
                  className="w-4 h-4 accent-white cursor-pointer"
                />
              </div>
            </div>
          )}

          {section === 'notifications' && (
            <div className="divide-y divide-[var(--border-subtle)]">
              <div className="py-4 flex items-center justify-between">
                <p className="text-sm font-medium">Message sounds</p>
                <input
                  type="checkbox"
                  checked={settings.sound_enabled}
                  onChange={(e) =>
                    onUpdateSettings({ sound_enabled: e.target.checked })
                  }
                  className="w-4 h-4 accent-white cursor-pointer"
                />
              </div>
              <div className="py-4 flex items-center justify-between">
                <p className="text-sm font-medium">Desktop notifications</p>
                <input
                  type="checkbox"
                  checked={settings.desktop_alerts}
                  onChange={(e) =>
                    onUpdateSettings({ desktop_alerts: e.target.checked })
                  }
                  className="w-4 h-4 accent-white cursor-pointer"
                />
              </div>
            </div>
          )}

          {section === 'shortcuts' && (
            <div className="space-y-2.5 text-sm text-[var(--text-muted)]">
              <p>
                <kbd className="px-2 py-0.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)]">
                  Enter
                </kbd>{' '}
                — Send message (when &quot;Enter is send&quot; is enabled)
              </p>
              <p>
                <kbd className="px-2 py-0.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)]">
                  Shift + Enter
                </kbd>{' '}
                — New line
              </p>
              <p>
                <kbd className="px-2 py-0.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)]">
                  Esc
                </kbd>{' '}
                — Close active popover or modal
              </p>
            </div>
          )}
=======
          <h2 className="text-xl font-bold capitalize border-b border-[#232631] pb-3">
            {section}
          </h2>

        {section === 'profile' && (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="flex items-center gap-4">
              {currentUser.avatar_url ? (
                <img
                  src={currentUser.avatar_url}
                  alt={currentUser.display_name}
                  className="w-16 h-16 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-[#18181B] border border-[#27272A] flex items-center justify-center text-white text-2xl font-bold shrink-0">
                  <User className="w-7 h-7 text-zinc-400" />
                </div>
              )}
              <label className="px-4 py-2 rounded-full bg-white text-black text-xs font-semibold hover:bg-zinc-200 cursor-pointer">
                Change Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file || !isSupabaseConfigured) return;
                    const ext = file.name.split('.').pop();
                    const path = `avatars/${currentUser.id}-${Date.now()}.${ext}`;
                    const { error } = await supabase.storage
                      .from('dingdong-media')
                      .upload(path, file);
                    if (error) return;
                    const { data: urlData } = supabase.storage
                      .from('dingdong-media')
                      .getPublicUrl(path);
                    const { data: updated } = await supabase
                      .from('profiles')
                      .update({ avatar_url: urlData.publicUrl })
                      .eq('id', currentUser.id)
                      .select()
                      .single();
                    if (updated) onProfileUpdated(updated as Profile);
                  }}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Display Name
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#18181B] border border-[#27272A] text-white text-sm focus:outline-none focus:border-white"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                About / Status
              </label>
              <input
                type="text"
                value={statusText}
                onChange={(e) => setStatusText(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#18181B] border border-[#27272A] text-white text-sm focus:outline-none focus:border-white"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-sm flex items-center gap-2 cursor-pointer"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : saved ? (
                <>
                  <Check className="w-4 h-4" /> Saved
                </>
              ) : (
                'Save Profile'
              )}
            </button>
          </form>
        )}

        {section === 'privacy' && (
          <div className="divide-y divide-[#18181B]">
            <div className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-white mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-white">
                    End-to-End Encryption (AES-256-GCM)
                  </p>
                  <p className="text-xs text-zinc-500">
                    Encrypts all text messages on your device before sending.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={e2eeEnabled}
                onChange={(e) => onToggleE2ee(e.target.checked)}
                className="w-4 h-4 accent-white cursor-pointer"
              />
            </div>
            <div className="py-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">
                  Last seen &amp; online
                </p>
                <p className="text-xs text-zinc-500">
                  Show when you are online to other users
                </p>
              </div>
              <input
                type="checkbox"
                checked={showOnline}
                onChange={(e) => setShowOnline(e.target.checked)}
                className="w-4 h-4 accent-white cursor-pointer"
              />
            </div>
            <div className="py-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">Read receipts</p>
                <p className="text-xs text-zinc-500">
                  Let others know when you have read their messages
                </p>
              </div>
              <input
                type="checkbox"
                checked={readReceipts}
                onChange={(e) => setReadReceipts(e.target.checked)}
                className="w-4 h-4 accent-white cursor-pointer"
              />
            </div>
          </div>
        )}

        {section === 'account' && (
          <div className="space-y-3 text-sm">
            <p>
              <span className="text-zinc-500">Account ID:</span>{' '}
              <code className="text-xs bg-[#18181B] px-2 py-0.5 rounded">
                {currentUser.id}
              </code>
            </p>
            <p>
              <span className="text-zinc-500">Phone:</span>{' '}
              {currentUser.phone || 'Not linked'}
            </p>
          </div>
        )}

        {section === 'chats' && (
          <div className="divide-y divide-[#18181B]">
            <div className="py-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">Theme</p>
                <p className="text-xs text-zinc-500">
                  Switch between Dark and Light mode
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    document.documentElement.classList.remove('light-mode');
                    localStorage.setItem('dingdong_theme', 'dark');
                  }}
                  className="px-3 py-1.5 rounded-full bg-white text-black text-xs font-semibold cursor-pointer"
                >
                  Dark
                </button>
                <button
                  type="button"
                  onClick={() => {
                    document.documentElement.classList.add('light-mode');
                    localStorage.setItem('dingdong_theme', 'light');
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#18181B] border border-[#27272A] text-white text-xs font-semibold cursor-pointer"
                >
                  Light
                </button>
              </div>
            </div>
            <div className="py-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">Enter is send</p>
                <p className="text-xs text-zinc-500">
                  Press Enter key to send messages
                </p>
              </div>
              <input
                type="checkbox"
                checked={enterToSend}
                onChange={(e) => setEnterToSend(e.target.checked)}
                className="w-4 h-4 accent-white cursor-pointer"
              />
            </div>
          </div>
        )}

        {section === 'notifications' && (
          <div className="divide-y divide-[#18181B]">
            <div className="py-4 flex items-center justify-between">
              <p className="text-sm font-medium text-white">Message sounds</p>
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
                className="w-4 h-4 accent-white cursor-pointer"
              />
            </div>
            <div className="py-4 flex items-center justify-between">
              <p className="text-sm font-medium text-white">
                Desktop notifications
              </p>
              <input
                type="checkbox"
                checked={desktopAlerts}
                onChange={(e) => setDesktopAlerts(e.target.checked)}
                className="w-4 h-4 accent-white cursor-pointer"
              />
            </div>
          </div>
        )}

        {section === 'shortcuts' && (
          <div className="space-y-2.5 text-sm text-zinc-400">
            <p>
              <kbd className="px-2 py-0.5 bg-[#18181B] rounded text-white">Enter</kbd>{' '}
              — Send message
            </p>
            <p>
              <kbd className="px-2 py-0.5 bg-[#18181B] rounded text-white">Esc</kbd>{' '}
              — Close active panel
            </p>
          </div>
        )}
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
        </div>
      </div>
    </div>
  );
}
