'use client';

import React, { useState } from 'react';
import { Profile } from '@/types/dingdong';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  Search,
  Heart,
  Star,
  History,
  KeyRound,
  Lock,
  MessageSquare,
  Palette,
  Bell,
  HardDrive,
  HelpCircle,
  ChevronRight,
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
  | 'appearance'
  | 'notifications'
  | 'storage'
  | 'help';

export default function SettingsView({
  currentUser,
  e2eeEnabled,
  onToggleE2ee,
  onProfileUpdated,
  onSignOut,
  onBack,
}: SettingsViewProps) {
  const [section, setSection] = useState<SettingsSection>('main');
  const [search, setSearch] = useState('');
  const [displayName, setDisplayName] = useState(currentUser.display_name);
  const [statusText, setStatusText] = useState(currentUser.status_text);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Local preference states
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

  const menuGroups = [
    [
      { id: 'chats' as const, label: 'Favourites', icon: Heart },
      { id: 'chats' as const, label: 'Starred', icon: Star },
    ],
    [{ id: 'chats' as const, label: 'Chat history', icon: History }],
    [
      { id: 'account' as const, label: 'Account', icon: KeyRound },
      { id: 'privacy' as const, label: 'Privacy', icon: Lock },
      { id: 'chats' as const, label: 'Chats', icon: MessageSquare },
      { id: 'appearance' as const, label: 'Appearance', icon: Palette },
      { id: 'notifications' as const, label: 'Notifications', icon: Bell },
      { id: 'storage' as const, label: 'Storage and data', icon: HardDrive },
    ],
    [{ id: 'help' as const, label: 'Help and feedback', icon: HelpCircle }],
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0b141a] text-[#e9edef] overflow-y-auto">
      {/* Top Bar */}
      <div className="px-6 py-4 bg-[#202c33] border-b border-[#222e35] flex items-center gap-3 sticky top-0 z-10">
        {section !== 'main' && (
          <button
            onClick={() => setSection('main')}
            className="p-2 rounded-full text-[#aebac1] hover:bg-[#2a3942] hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <h1 className="text-lg font-semibold capitalize">
          {section === 'main' ? 'Settings' : section}
        </h1>
      </div>

      <div className="max-w-2xl w-full mx-auto p-6 space-y-5">
        {section === 'main' && (
          <>
            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#8696a0] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search settings"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#202c33] text-sm text-white placeholder-[#8696a0] focus:outline-none"
              />
            </div>

            {/* Profile Card */}
            <button
              onClick={() => setSection('profile')}
              className="w-full p-4 rounded-xl bg-[#202c33] hover:bg-[#2a3942] transition flex items-center gap-4 text-left cursor-pointer"
            >
              {currentUser.avatar_url ? (
                <img
                  src={currentUser.avatar_url}
                  alt={currentUser.display_name}
                  className="w-14 h-14 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-[#00a884] flex items-center justify-center text-white text-xl font-bold shrink-0">
                  {currentUser.display_name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-white text-base truncate">
                  {currentUser.display_name}
                </p>
                <p className="text-xs text-[#8696a0] truncate mt-0.5">
                  {currentUser.status_text}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-[#8696a0]" />
            </button>

            {/* Grouped Menu */}
            {menuGroups.map((group, gi) => {
              const visible = group.filter((item) =>
                item.label.toLowerCase().includes(search.toLowerCase())
              );
              if (visible.length === 0) return null;
              return (
                <div
                  key={gi}
                  className="rounded-xl bg-[#202c33] divide-y divide-[#2a3942] overflow-hidden"
                >
                  {visible.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        onClick={() => setSection(item.id)}
                        className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#2a3942] transition cursor-pointer"
                      >
                        <div className="flex items-center gap-3.5">
                          <Icon className="w-5 h-5 text-[#aebac1]" />
                          <span className="text-sm font-medium text-[#e9edef]">
                            {item.label}
                          </span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#8696a0]" />
                      </button>
                    );
                  })}
                </div>
              );
            })}

            {/* Sign Out */}
            <button
              onClick={onSignOut}
              className="w-full px-4 py-3.5 rounded-xl bg-[#202c33] hover:bg-red-500/15 text-red-400 flex items-center gap-3 text-sm font-medium transition cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
              <span>Log out</span>
            </button>
          </>
        )}

        {section === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="p-5 rounded-xl bg-[#202c33] space-y-4"
          >
            <div className="flex items-center gap-4">
              {currentUser.avatar_url ? (
                <img
                  src={currentUser.avatar_url}
                  alt={currentUser.display_name}
                  className="w-16 h-16 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-[#00a884] flex items-center justify-center text-white text-2xl font-bold shrink-0">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <label className="px-3.5 py-2 rounded-lg bg-[#111b21] border border-[#2a3942] text-xs font-medium text-[#00a884] hover:bg-[#2a3942] cursor-pointer">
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
              <label className="block text-xs text-[#8696a0] mb-1">
                Display Name
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#111b21] border border-[#2a3942] text-white text-sm focus:outline-none focus:border-[#00a884]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#8696a0] mb-1">
                About / Status
              </label>
              <input
                type="text"
                value={statusText}
                onChange={(e) => setStatusText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#111b21] border border-[#2a3942] text-white text-sm focus:outline-none focus:border-[#00a884]"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-[#00a884] hover:bg-[#06cf9c] text-[#111b21] font-semibold text-sm flex items-center gap-2 cursor-pointer"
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
          <div className="rounded-xl bg-[#202c33] divide-y divide-[#2a3942]">
            <div className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#00a884] mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-white">
                    End-to-End Encryption (AES-256-GCM)
                  </p>
                  <p className="text-xs text-[#8696a0]">
                    Encrypts all text messages on your device before sending.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={e2eeEnabled}
                onChange={(e) => onToggleE2ee(e.target.checked)}
                className="w-4 h-4 accent-[#00a884] cursor-pointer"
              />
            </div>
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">
                  Last seen &amp; online
                </p>
                <p className="text-xs text-[#8696a0]">
                  Show when you are online to other users
                </p>
              </div>
              <input
                type="checkbox"
                checked={showOnline}
                onChange={(e) => setShowOnline(e.target.checked)}
                className="w-4 h-4 accent-[#00a884] cursor-pointer"
              />
            </div>
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">Read receipts</p>
                <p className="text-xs text-[#8696a0]">
                  Let others know when you have read their messages
                </p>
              </div>
              <input
                type="checkbox"
                checked={readReceipts}
                onChange={(e) => setReadReceipts(e.target.checked)}
                className="w-4 h-4 accent-[#00a884] cursor-pointer"
              />
            </div>
          </div>
        )}

        {section === 'account' && (
          <div className="p-5 rounded-xl bg-[#202c33] space-y-3 text-sm">
            <p>
              <span className="text-[#8696a0]">Account ID:</span>{' '}
              <code className="text-xs bg-[#111b21] px-2 py-0.5 rounded">
                {currentUser.id}
              </code>
            </p>
            <p>
              <span className="text-[#8696a0]">Email:</span>{' '}
              {currentUser.email || 'Not linked'}
            </p>
            <p>
              <span className="text-[#8696a0]">Phone:</span>{' '}
              {currentUser.phone || 'Not linked'}
            </p>
          </div>
        )}

        {section === 'chats' && (
          <div className="rounded-xl bg-[#202c33] divide-y divide-[#2a3942]">
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">Enter is send</p>
                <p className="text-xs text-[#8696a0]">
                  Press Enter key to send messages
                </p>
              </div>
              <input
                type="checkbox"
                checked={enterToSend}
                onChange={(e) => setEnterToSend(e.target.checked)}
                className="w-4 h-4 accent-[#00a884] cursor-pointer"
              />
            </div>
          </div>
        )}

        {section === 'notifications' && (
          <div className="rounded-xl bg-[#202c33] divide-y divide-[#2a3942]">
            <div className="p-4 flex items-center justify-between">
              <p className="text-sm font-medium text-white">Message sounds</p>
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#00a884] cursor-pointer"
              />
            </div>
            <div className="p-4 flex items-center justify-between">
              <p className="text-sm font-medium text-white">
                Desktop notifications
              </p>
              <input
                type="checkbox"
                checked={desktopAlerts}
                onChange={(e) => setDesktopAlerts(e.target.checked)}
                className="w-4 h-4 accent-[#00a884] cursor-pointer"
              />
            </div>
          </div>
        )}

        {(section === 'appearance' || section === 'storage' || section === 'help') && (
          <div className="p-5 rounded-xl bg-[#202c33] text-sm text-[#8696a0]">
            {section === 'appearance' &&
              'WhatsApp Dark theme is active. System-synced light/dark themes coming soon.'}
            {section === 'storage' &&
              'Media attachments are stored in Supabase Storage (1 GB free tier).'}
            {section === 'help' &&
              'Dingdong v1.0 — Built with Next.js, Supabase Realtime, Firebase Auth, and WebRTC.'}
          </div>
        )}
      </div>
    </div>
  );
}
