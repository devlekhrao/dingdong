'use client';

<<<<<<< HEAD
import React, { useState, useMemo } from 'react';
import { Chat, Profile } from '@/types/dingdong';
import {
  MessageSquareText,
  Phone,
  Users,
  Contact,
  Search,
  Plus,
  Video,
  Check,
  UserPlus,
  Settings,
  LogOut,
  Layers,
  Gamepad2,
  ShoppingBag,
  Megaphone,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';

export type NavTab =
  | 'chats'
  | 'servers'
  | 'explore'
  | 'shop'
  | 'business'
  | 'calls'
  | 'groups'
  | 'people';

interface SidebarProps {
  currentUser: Profile;
  savedAccounts: Profile[];
  chats: Chat[];
  allUsers: Profile[];
  onlineUserIds: Set<string>;
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onStartDirectChat: (user: Profile) => void;
  onStartCallFromList: (chat: Chat, callType: 'audio' | 'video') => void;
  onOpenCreateGroup: () => void;
  onOpenSettings: () => void;
  onSwitchAccount: (user: Profile) => void;
  onAddAccount: () => void;
  onSignOut: () => void;
  onSearchUsers?: (query: string) => void;
  onNavChange?: (tab: NavTab) => void;
=======
import React, { useState } from 'react';
import { Chat, Profile, CallType } from '@/types/dingdong';
import {
  Search,
  Users,
  LogOut,
  Plus,
  Circle,
  MessageSquareText,
  Phone,
  Video,
  Contact,
  User,
  MoreHorizontal,
  Settings,
} from 'lucide-react';
import MobileBottomNav from '@/components/mobile/MobileBottomNav';

interface SidebarProps {
  currentUser: Profile;
  chats: Chat[];
  allUsers: Profile[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onStartDirectChat: (otherUser: Profile) => void;
  onStartCallFromList: (chat: Chat, callType: CallType) => void;
  onOpenCreateGroup: () => void;
  onOpenSettings: () => void;
  onSignOut: () => void;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
}

export default function Sidebar({
  currentUser,
<<<<<<< HEAD
  savedAccounts,
  chats,
  allUsers,
  onlineUserIds,
=======
  chats,
  allUsers,
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  activeChatId,
  onSelectChat,
  onStartDirectChat,
  onStartCallFromList,
  onOpenCreateGroup,
  onOpenSettings,
<<<<<<< HEAD
  onSwitchAccount,
  onAddAccount,
  onSignOut,
  onSearchUsers,
  onNavChange,
}: SidebarProps) {
  const [nav, setNav] = useState<NavTab>('chats');
  const [chatFilter, setChatFilter] = useState<'all' | 'groups'>('all');
  const [search, setSearch] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const getChatName = (chat: Chat) => {
    if (chat.type === 'group') return chat.name || 'Group';
=======
  onSignOut,
}: SidebarProps) {
  const [search, setSearch] = useState('');
  const [nav, setNav] = useState<'chats' | 'people' | 'groups' | 'calls'>('chats');

  const getChatTitle = (chat: Chat) => {
    if (chat.type === 'group') return chat.name || 'Unnamed Group';
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    const other = chat.members?.find((m) => m.id !== currentUser.id);
    return other?.display_name || 'Direct Chat';
  };

<<<<<<< HEAD
  const getOtherMember = (chat: Chat) =>
    chat.members?.find((m) => m.id !== currentUser.id);

  const filteredChats = useMemo(() => {
    return chats.filter((chat) => {
      if (chatFilter === 'groups' && chat.type !== 'group') return false;
      if (nav === 'groups' && chat.type !== 'group') return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return getChatName(chat).toLowerCase().includes(q);
    });
  }, [chats, chatFilter, nav, search, currentUser.id]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allUsers.filter((u) => {
      if (u.id === currentUser.id) return false;
      if (!q) return true;
      return (
        u.display_name.toLowerCase().includes(q) ||
        (u.phone && u.phone.includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q))
      );
    });
  }, [allUsers, currentUser.id, search]);

  const headerTitle =
    nav === 'people'
      ? 'People'
      : nav === 'groups'
      ? 'Groups'
      : nav === 'calls'
      ? 'Calls'
      : nav === 'servers'
      ? 'Servers'
      : nav === 'explore'
      ? 'Explore'
      : nav === 'shop'
      ? 'Digital Shop'
      : nav === 'business'
      ? 'Business & Ads'
      : 'Chats';

  const railItems: { id: NavTab; label: string; icon: React.ElementType }[] = [
    { id: 'chats', label: 'Chats', icon: MessageSquareText },
    { id: 'servers', label: 'Servers', icon: Layers },
    { id: 'explore', label: 'Explore & Worlds', icon: Gamepad2 },
    { id: 'shop', label: 'Digital Shop', icon: ShoppingBag },
    { id: 'business', label: 'Business & Ads', icon: Megaphone },
    { id: 'calls', label: 'Calls', icon: Phone },
    { id: 'groups', label: 'Groups', icon: Users },
    { id: 'people', label: 'People', icon: Contact },
  ];

  return (
    <div className="flex h-full w-full md:w-auto select-none">
      {/* Left App Rail */}
      <div className="hidden md:flex w-[68px] bg-[var(--bg-rail)] border-r border-[var(--border-subtle)] flex-col justify-between items-center py-3 shrink-0">
        <div className="flex flex-col items-center gap-2 w-full px-2">
          <img
            src="/logo-dark.svg"
            alt="Dingdong"
            title="Dingdong"
            className="w-8 h-8 mb-1 opacity-90"
          />
          {railItems.map((item) => {
            const Icon = item.icon;
            const active = nav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setNav(item.id);
                  onNavChange?.(item.id);
                }}
                title={item.label}
                className={`w-10 h-10 flex items-center justify-center rounded-xl transition cursor-pointer ${
                  active
                    ? 'bg-zinc-800 text-white'
                    : 'text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={1.75} />
              </button>
            );
          })}
        </div>

        {/* Bottom Profile Avatar */}
        <div className="relative flex flex-col items-center gap-2 border-t border-[var(--border-subtle)] pt-3 w-full px-2">
          <button
            onClick={() => setShowProfileMenu((v) => !v)}
            title="Profile & Accounts"
            className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center text-xs font-bold overflow-hidden cursor-pointer hover:opacity-90 transition"
=======
  const getChatOnline = (chat: Chat) => {
    if (chat.type === 'group') return false;
    const other = chat.members?.find((m) => m.id !== currentUser.id);
    return Boolean(other?.is_online);
  };

  const filteredChats = chats
    .filter((c) => (nav === 'groups' ? c.type === 'group' : true))
    .filter((c) => getChatTitle(c).toLowerCase().includes(search.toLowerCase()));

  const filteredUsers = allUsers.filter(
    (u) =>
      u.id !== currentUser.id &&
      (u.display_name.toLowerCase().includes(search.toLowerCase()) ||
        (u.email && u.email.toLowerCase().includes(search.toLowerCase())) ||
        (u.phone && u.phone.includes(search)))
  );

  return (
    <div className="flex h-full w-full md:w-auto">
      {/* Far-Left Element-Style Space Rail (Desktop/Tablet) */}
      <nav className="hidden md:flex w-[68px] bg-[#16181F] border-r border-[#232631] flex-col justify-between items-center py-3 shrink-0">
        <div className="flex flex-col items-center gap-2.5 w-full px-2">
          <img
            src="/logo-dark.svg"
            alt="Dingdong"
            className="w-8 h-8 mb-1 opacity-90"
          />
          <button
            onClick={() => setNav('chats')}
            title="Chats"
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-[#232631] transition cursor-pointer"
          >
            <MessageSquareText
              className={`w-5 h-5 ${
                nav === 'chats'
                  ? 'fill-white text-white'
                  : 'text-[#8E95A5]'
              }`}
            />
          </button>

          <button
            onClick={() => setNav('calls')}
            title="Calls"
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-[#232631] transition cursor-pointer"
          >
            <Phone
              className={`w-5 h-5 ${
                nav === 'calls'
                  ? 'fill-white text-white'
                  : 'text-[#8E95A5]'
              }`}
            />
          </button>

          <button
            onClick={() => setNav('groups')}
            title="Groups"
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-[#232631] transition cursor-pointer"
          >
            <Users
              className={`w-5 h-5 ${
                nav === 'groups'
                  ? 'fill-white text-white'
                  : 'text-[#8E95A5]'
              }`}
            />
          </button>

          <button
            onClick={() => setNav('people')}
            title="People"
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-[#232631] transition cursor-pointer"
          >
            <Contact
              className={`w-5 h-5 ${
                nav === 'people'
                  ? 'fill-white text-white'
                  : 'text-[#8E95A5]'
              }`}
            />
          </button>
        </div>

        {/* Bottom Profile & Sign Out */}
        <div className="flex flex-col items-center gap-2 border-t border-[#232631] pt-3 w-full px-2">
          <button
            onClick={onOpenSettings}
            title={currentUser.display_name}
            className="w-9 h-9 rounded-full bg-[#232631] border border-[#343848] flex items-center justify-center text-white text-xs font-bold overflow-hidden cursor-pointer"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          >
            {currentUser.avatar_url ? (
              <img
                src={currentUser.avatar_url}
                alt={currentUser.display_name}
                className="w-full h-full object-cover"
              />
<<<<<<< HEAD
            ) : (
              currentUser.display_name.slice(0, 1).toUpperCase()
            )}
          </button>

          {showProfileMenu && (
            <div className="absolute bottom-12 left-3 z-50 w-64 rounded-2xl bg-[#121215] border border-zinc-800 shadow-2xl p-2 text-xs">
              <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Profiles
              </div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {savedAccounts.map((acc) => {
                  const isCurrent = acc.id === currentUser.id;
                  return (
                    <button
                      key={acc.id}
                      onClick={() => {
                        setShowProfileMenu(false);
                        if (!isCurrent) onSwitchAccount(acc);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition cursor-pointer ${
                        isCurrent
                          ? 'bg-zinc-800/80 text-white'
                          : 'hover:bg-zinc-800/40 text-zinc-300'
                      }`}
                    >
                      <div className="w-7 h-7 rounded-full bg-white text-black flex items-center justify-center font-bold text-xs shrink-0">
                        {acc.display_name.slice(0, 1).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">
                          {acc.display_name}
                        </div>
                        <div className="text-[11px] text-zinc-500 truncate">
                          {acc.phone || acc.email || 'Account'}
                        </div>
                      </div>
                      {isCurrent && <Check className="w-3.5 h-3.5 text-white" />}
                    </button>
                  );
                })}
              </div>

              <div className="my-1.5 border-t border-zinc-800" />
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  onAddAccount();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-zinc-300 hover:bg-zinc-800/50 transition cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add profile</span>
              </button>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  onOpenSettings();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-zinc-300 hover:bg-zinc-800/50 transition cursor-pointer"
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  onSignOut();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-red-400 hover:bg-red-500/10 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Sidebar Panel */}
      <div className="w-full md:w-[340px] lg:w-[370px] bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)] flex flex-col h-full shrink-0">
        {/* Top Header */}
        <div className="px-4 pt-3.5 pb-3 border-b border-[var(--border-subtle)]">
          <div className="flex items-center justify-between">
            <button
              onClick={onOpenCreateGroup}
              className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span>New Group</span>
            </button>
            <button
              onClick={() => setNav('people')}
              title="New chat"
              className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center hover:bg-zinc-200 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <h1 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight mt-2.5">
            {headerTitle}
          </h1>

          {/* Search */}
          <div className="relative mt-3">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (nav === 'people') {
                  onSearchUsers?.(e.target.value);
                }
              }}
              placeholder={
                nav === 'people'
                  ? 'Search by name, phone, or email'
                  : `Search ${headerTitle.toLowerCase()}`
              }
              className="w-full pl-9 pr-4 py-2 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Filter Pills for Chats */}
          {nav === 'chats' && (
            <div className="flex items-center gap-2 mt-3">
              <button
                onClick={() => setChatFilter('all')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                  chatFilter === 'all'
                    ? 'bg-white text-black'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-white'
=======
            ) : currentUser.display_name.startsWith('+') ? (
              <User className="w-4 h-4 text-zinc-300" />
            ) : (
              currentUser.display_name.charAt(0).toUpperCase()
            )}
          </button>
        </div>
      </nav>

      {/* Middle Chat List Pane */}
      <aside className="flex-1 md:w-[340px] lg:w-[360px] bg-black md:bg-[#111318] border-r border-[#1C1C1E] flex flex-col h-full">
        {/* Header */}
        <div className="px-4 pt-3 pb-2">
          <div className="flex items-center justify-between">
            <button
              onClick={onOpenCreateGroup}
              title="New Group"
              className="w-8 h-8 rounded-full bg-[#1C1C1E] text-white flex items-center justify-center hover:bg-[#2C2C2E] transition cursor-pointer"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
            <button
              onClick={() => setNav(nav === 'people' ? 'chats' : 'people')}
              title="New Chat"
              className="w-8 h-8 rounded-full bg-[#00A884] hover:bg-[#06cf9c] text-white flex items-center justify-center transition cursor-pointer"
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>
          <h1 className="text-3xl font-bold text-[#00A884] tracking-tight mt-2">
            {nav === 'people'
              ? 'People'
              : nav === 'groups'
              ? 'Groups'
              : nav === 'calls'
              ? 'Calls'
              : 'Dingdong'}
          </h1>
        </div>

        {/* Search Pill */}
        <div className="px-3 py-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8E95A5] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search or start a new chat"
              className="w-full pl-10 pr-4 py-2 rounded-full bg-[#1E212B] text-sm text-white placeholder-[#8E95A5] focus:outline-none"
            />
          </div>
          {nav !== 'calls' && nav !== 'people' && (
            <div className="flex items-center gap-2 mt-2.5">
              <button
                onClick={() => setNav('chats')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                  nav === 'chats'
                    ? 'bg-white text-black'
                    : 'bg-[#1E212B] text-[#8E95A5] hover:text-white'
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                }`}
              >
                All
              </button>
              <button
<<<<<<< HEAD
                onClick={() => setChatFilter('groups')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                  chatFilter === 'groups'
                    ? 'bg-white text-black'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-white'
=======
                onClick={() => setNav('groups')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                  nav === 'groups'
                    ? 'bg-white text-black'
                    : 'bg-[#1E212B] text-[#8E95A5] hover:text-white'
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                }`}
              >
                Groups
              </button>
            </div>
          )}
        </div>

<<<<<<< HEAD
        {/* Content List */}
        <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
          {(nav === 'chats' || nav === 'groups') && (
            <>
              {filteredChats.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-[var(--text-muted)]">
                  No chats yet. Click <strong>+</strong> to message someone or
                  create a group.
                </div>
              ) : (
                filteredChats.map((chat) => {
                  const name = getChatName(chat);
                  const other = getOtherMember(chat);
                  const isOnline = other ? onlineUserIds.has(other.id) : false;
                  const active = chat.id === activeChatId;
                  return (
                    <button
                      key={chat.id}
                      onClick={() => onSelectChat(chat.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left transition cursor-pointer ${
                        active
                          ? 'bg-zinc-800/80 text-white'
                          : 'hover:bg-[var(--bg-hover)] text-[var(--text-primary)]'
                      }`}
                    >
                      <div className="relative w-11 h-11 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-semibold shrink-0">
                        {chat.type === 'group' ? (
                          <Users className="w-5 h-5 text-zinc-300" />
                        ) : (
                          name.slice(0, 1).toUpperCase()
                        )}
                        {isOnline && (
                          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[var(--bg-sidebar)]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-sm truncate">
                            {name}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                          {chat.last_message?.content || 'No messages yet'}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </>
          )}

          {nav === 'calls' && (
            <>
              {chats.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-[var(--text-muted)]">
                  No contacts to call yet. Start a chat in <strong>People</strong>{' '}
                  first.
                </div>
              ) : (
                chats.map((chat) => {
                  const name = getChatName(chat);
                  return (
                    <div
                      key={chat.id}
                      className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl hover:bg-[var(--bg-hover)]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-semibold shrink-0">
                          {name.slice(0, 1).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium truncate">
                          {name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onStartCallFromList(chat, 'audio')}
                          title="Voice call"
                          className="p-2 rounded-full hover:bg-zinc-800 text-zinc-300 cursor-pointer"
                        >
                          <Phone className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onStartCallFromList(chat, 'video')}
                          title="Video call"
                          className="p-2 rounded-full hover:bg-zinc-800 text-zinc-300 cursor-pointer"
                        >
                          <Video className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}

          {nav === 'people' && (
            <>
              {filteredUsers.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-[var(--text-muted)]">
                  Type a name or phone number to find people on Dingdong.
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => onStartDirectChat(user)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left hover:bg-[var(--bg-hover)] transition cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-semibold shrink-0">
                      {user.display_name.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">
                        {user.display_name}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] truncate">
                        {user.status_text || user.phone || 'Dingdong user'}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </>
          )}

          {nav === 'servers' && (
            <div className="p-3 space-y-2.5">
              <div className="p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Servers & Communities
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-zinc-400" />
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Discord-style channels + Reddit-style threads and upvotes.
                </p>
                <button
                  onClick={onOpenCreateGroup}
                  className="w-full py-2 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition cursor-pointer"
                >
                  Create a Server
                </button>
              </div>
              {['Design & Builders', 'Gaming Hub', 'Indie Founders'].map(
                (srv) => (
                  <div
                    key={srv}
                    className="flex items-center justify-between px-3 py-2.5 rounded-2xl hover:bg-[var(--bg-hover)] transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-zinc-800 flex items-center justify-center text-xs font-bold">
                        {srv.slice(0, 1)}
                      </div>
                      <div>
                        <div className="text-sm font-medium">{srv}</div>
                        <div className="text-[11px] text-zinc-500">
                          #general · #threads
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-zinc-500" />
                  </div>
                )
              )}
            </div>
          )}

          {nav === 'explore' && (
            <div className="p-3 space-y-2.5">
              <div className="p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Explore & Worlds
                </span>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Discover live rooms, public servers, and interactive worlds.
                </p>
              </div>
              {['Live Lounge', 'Trivia Arena', 'Creator Hangout'].map(
                (world) => (
                  <div
                    key={world}
                    className="flex items-center justify-between px-3 py-2.5 rounded-2xl hover:bg-[var(--bg-hover)] transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-zinc-800 flex items-center justify-center">
                        <Gamepad2 className="w-4 h-4 text-zinc-300" />
                      </div>
                      <div>
                        <div className="text-sm font-medium">{world}</div>
                        <div className="text-[11px] text-zinc-500">
                          Public world · Join now
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-zinc-500" />
                  </div>
                )
              )}
            </div>
          )}

          {nav === 'shop' && (
            <div className="p-3 space-y-2.5">
              <div className="p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Digital Shop
                </span>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Creator storefronts, server perks, digital assets, and themes.
                </p>
              </div>
              {[
                { name: 'Pro Creator Pack', price: '$4.99' },
                { name: 'Custom Server Badge', price: '$2.99' },
                { name: 'Soundboard Bundle', price: '$1.99' },
              ].map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between px-3 py-2.5 rounded-2xl hover:bg-[var(--bg-hover)] transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-zinc-800 flex items-center justify-center">
                      <ShoppingBag className="w-4 h-4 text-zinc-300" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">{item.name}</div>
                      <div className="text-[11px] text-zinc-500">
                        Digital item
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-white">
                    {item.price}
                  </span>
                </div>
              ))}
            </div>
          )}

          {nav === 'business' && (
            <div className="p-3 space-y-2.5">
              <div className="p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Business & Ads
                </span>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Launch promoted posts, manage your storefront, and track reach.
                </p>
                <button className="w-full py-2 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition cursor-pointer">
                  Create Campaign
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
=======
        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {nav === 'calls' ? (
            filteredChats.length === 0 ? (
              <div className="p-8 text-center text-[#8696a0] text-sm">
                No contacts to call yet. Start a chat in <strong>People</strong> first.
              </div>
            ) : (
              filteredChats.map((chat) => {
                const title = getChatTitle(chat);
                return (
                  <div
                    key={chat.id}
                    className="w-full px-3 py-3 flex items-center justify-between gap-3 border-b border-[#202c33]/60 hover:bg-[#202c33] transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-[#2a3942] flex items-center justify-center text-white font-semibold shrink-0">
                        {title.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-[#e9edef] truncate text-[15px]">
                          {title}
                        </p>
                        <p className="text-xs text-[#8696a0]">
                          Tap to start audio or video call
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => onStartCallFromList(chat, 'audio')}
                        title="Audio Call"
                        className="p-2.5 rounded-full bg-[#2a3942] text-white hover:bg-white hover:text-[#111b21] transition cursor-pointer"
                      >
                        <Phone className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onStartCallFromList(chat, 'video')}
                        title="Video Call"
                        className="p-2.5 rounded-full bg-[#2a3942] text-white hover:bg-white hover:text-[#111b21] transition cursor-pointer"
                      >
                        <Video className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )
          ) : nav !== 'people' ? (
            filteredChats.length === 0 ? (
              <div className="p-8 text-center text-[#8696a0] text-sm">
                No chats yet. Click <strong>+</strong> to message someone or create a group.
              </div>
            ) : (
              filteredChats.map((chat) => {
                const title = getChatTitle(chat);
                const online = getChatOnline(chat);
                const isActive = chat.id === activeChatId;
                return (
                  <button
                    key={chat.id}
                    onClick={() => onSelectChat(chat.id)}
                    className={`w-full px-3 py-3 flex items-center gap-3 text-left transition cursor-pointer border-b border-[#202c33]/60 ${
                      isActive ? 'bg-[#2a3942]' : 'hover:bg-[#202c33]'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold ${
                          chat.type === 'group' ? 'bg-[#6366F1]' : 'bg-[#1C1C1E]'
                        }`}
                      >
                        {chat.type === 'group' ? (
                          <Users className="w-5 h-5" />
                        ) : title.startsWith('+') ? (
                          <User className="w-5 h-5 text-[#8E8E93]" />
                        ) : (
                          title.charAt(0).toUpperCase()
                        )}
                      </div>
                      {online && (
                        <Circle className="w-3 h-3 fill-[#25D366] text-black absolute bottom-0 right-0" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between items-baseline">
                        <p className="font-medium text-[#e9edef] truncate text-[15px]">
                          {title}
                        </p>
                        {chat.last_message && (
                          <span className="text-[11px] text-white shrink-0 ml-2">
                            {new Date(chat.last_message.created_at).toLocaleTimeString(
                              [],
                              { hour: '2-digit', minute: '2-digit' }
                            )}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#8696a0] truncate mt-0.5">
                        {chat.last_message
                          ? chat.last_message.content || 'Media attachment'
                          : chat.type === 'group'
                          ? `${chat.members?.length || 1} members`
                          : 'Tap to start chatting'}
                      </p>
                    </div>
                  </button>
                );
              })
            )
          ) : filteredUsers.length === 0 ? (
            <div className="p-8 text-center text-[#8696a0] text-sm">
              No other users found yet.
            </div>
          ) : (
            filteredUsers.map((user) => (
              <button
                key={user.id}
                onClick={() => {
                  onStartDirectChat(user);
                  setNav('chats');
                }}
                className="w-full px-3 py-3 flex items-center gap-3 text-left hover:bg-[#202c33] transition cursor-pointer border-b border-[#202c33]/60"
              >
                <div className="relative shrink-0">
                  <div className="w-12 h-12 rounded-full bg-[#2a3942] flex items-center justify-center text-white font-semibold">
                    {user.display_name.charAt(0).toUpperCase()}
                  </div>
                  {user.is_online && (
                    <Circle className="w-3 h-3 fill-[#25D366] text-[#111b21] absolute bottom-0 right-0" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[#e9edef] truncate text-[15px]">
                    {user.display_name}
                  </p>
                  <p className="text-xs text-[#8696a0] truncate">
                    {user.phone || user.email || user.status_text}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Mobile Bottom Navigation Bar */}
        <MobileBottomNav
          activeTab={nav}
          chatsCount={chats.length}
          onSelectTab={setNav}
          onOpenSettings={onOpenSettings}
        />
      </aside>
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    </div>
  );
}
