'use client';

import React, { useState } from 'react';
import { Profile } from '@/types/dingdong';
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
  e2eeEnabled: boolean;
  onToggleE2ee: (enabled: boolean) => void;
  onProfileUpdated: (updated: Profile) => void;
  onSignOut: () => void;
  onBack: () => void;
}

type SettingsSection =
  | 'main'
  | 'profile'
  | 'account'
  | 'privacy'
  | 'chats'
  | 'notifications'
  | 'shortcuts';

export default function SettingsView({
  currentUser,
  e2eeEnabled,
  onToggleE2ee,
  onProfileUpdated,
  onSignOut,
  onBack,
}: SettingsViewProps) {
  const [section, setSection] = useState<Exclude<SettingsSection, 'main'>>('profile');
  const [search, setSearch] = useState('');
  const [displayName, setDisplayName] = useState(currentUser.display_name);
  const [statusText, setStatusText] = useState(currentUser.status_text);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [showOnline, setShowOnline] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);
  const [enterToSend, setEnterToSend] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [desktopAlerts, setDesktopAlerts] = useState(true);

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
      subtitle: 'Security notifications, account info',
      icon: KeyRound,
    },
    {
      id: 'privacy' as const,
      title: 'Privacy',
      subtitle: 'End-to-end encryption, last seen, read receipts',
      icon: Lock,
    },
    {
      id: 'chats' as const,
      title: 'Chats',
      subtitle: 'Theme, wallpaper, chat settings',
      icon: MessageSquare,
    },
    {
      id: 'notifications' as const,
      title: 'Notifications',
      subtitle: 'Messages, groups, calls, sounds',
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
    <div className="flex-1 flex flex-col md:flex-row h-full bg-black text-white overflow-hidden">
      {/* Left Settings Sidebar */}
      <aside className="w-full md:w-80 max-h-[42vh] md:max-h-none bg-[#111318] border-b md:border-b-0 md:border-r border-[#232631] flex flex-col shrink-0 overflow-y-auto">
        <div className="px-5 py-4 border-b border-[#232631]">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="md:hidden p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-[#18181B] cursor-pointer"
              title="Back to Chats"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold">Settings</h1>
          </div>
          <div className="relative mt-3">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search settings"
              className="w-full pl-10 pr-4 py-2 rounded-full bg-[#18181B] border border-[#27272A] text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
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
                    ? 'bg-white text-black'
                    : 'text-zinc-300 hover:bg-[#18181B]'
                }`}
              >
                <Icon
                  className={`w-5 h-5 shrink-0 ${
                    active ? 'text-black' : 'text-zinc-400'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium">{item.title}</p>
                  <p
                    className={`text-xs truncate ${
                      active ? 'text-zinc-700' : 'text-zinc-500'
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
            className="w-full py-3 px-3 flex items-center gap-3.5 hover:bg-[#18181B] rounded-xl transition text-left text-red-400 cursor-pointer mt-2"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-sm font-medium">Log out</p>
              <p className="text-xs text-zinc-500">Sign out of Dingdong</p>
            </div>
          </button>
        </div>
      </aside>

      {/* Right Settings Content Pane */}
      <div className="flex-1 overflow-y-auto p-6 md:p-10">
        <div className="max-w-xl space-y-6">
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
        </div>
      </div>
    </div>
  );
}
