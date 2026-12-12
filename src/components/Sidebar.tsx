'use client';

import React, { useState } from 'react';
import { Chat, Profile, CallType } from '@/types/dingdong';
import {
  Search,
  Users,
  LogOut,
  Plus,
  Circle,
  MessageCircle,
  Phone,
  Video,
  UserSearch,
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
}

export default function Sidebar({
  currentUser,
  chats,
  allUsers,
  activeChatId,
  onSelectChat,
  onStartDirectChat,
  onStartCallFromList,
  onOpenCreateGroup,
  onOpenSettings,
  onSignOut,
}: SidebarProps) {
  const [search, setSearch] = useState('');
  const [nav, setNav] = useState<'chats' | 'people' | 'groups' | 'calls'>('chats');

  const getChatTitle = (chat: Chat) => {
    if (chat.type === 'group') return chat.name || 'Unnamed Group';
    const other = chat.members?.find((m) => m.id !== currentUser.id);
    return other?.display_name || 'Direct Chat';
  };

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
      {/* Far-Left WhatsApp Web Slim Icon Rail (Desktop/Tablet) */}
      <nav className="hidden md:flex w-[60px] bg-[#16181F] border-r border-[#232631] flex-col justify-between items-center py-3 shrink-0">
        <div className="flex flex-col items-center gap-2 w-full px-2">
          <button
            onClick={() => setNav('chats')}
            title="Chats"
            className={`w-10 h-10 flex items-center justify-center rounded-full transition cursor-pointer ${
              nav === 'chats'
                ? 'bg-[#6366F1]/20 text-[#818CF8]'
                : 'text-[#8E95A5] hover:bg-[#232631] hover:text-white'
            }`}
          >
            <MessageCircle className="w-5 h-5" />
          </button>

          <button
            onClick={() => setNav('calls')}
            title="Calls"
            className={`w-10 h-10 flex items-center justify-center rounded-full transition cursor-pointer ${
              nav === 'calls'
                ? 'bg-[#6366F1]/20 text-[#818CF8]'
                : 'text-[#8E95A5] hover:bg-[#232631] hover:text-white'
            }`}
          >
            <Phone className="w-5 h-5" />
          </button>

          <button
            onClick={() => setNav('groups')}
            title="Groups"
            className={`w-10 h-10 flex items-center justify-center rounded-full transition cursor-pointer ${
              nav === 'groups'
                ? 'bg-[#6366F1]/20 text-[#818CF8]'
                : 'text-[#8E95A5] hover:bg-[#232631] hover:text-white'
            }`}
          >
            <Users className="w-5 h-5" />
          </button>

          <button
            onClick={() => setNav('people')}
            title="People"
            className={`w-10 h-10 flex items-center justify-center rounded-full transition cursor-pointer ${
              nav === 'people'
                ? 'bg-[#6366F1]/20 text-[#818CF8]'
                : 'text-[#8E95A5] hover:bg-[#232631] hover:text-white'
            }`}
          >
            <UserSearch className="w-5 h-5" />
          </button>
        </div>

        {/* Bottom Settings, Profile & Sign Out */}
        <div className="flex flex-col items-center gap-2 border-t border-[#232631] pt-3 w-full px-2">
          <button
            onClick={onOpenSettings}
            title="Settings"
            className="w-10 h-10 flex items-center justify-center rounded-full text-[#8E95A5] hover:bg-[#232631] hover:text-white transition cursor-pointer"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button
            onClick={onOpenSettings}
            title={currentUser.display_name}
            className="w-9 h-9 rounded-full bg-[#232631] border border-[#343848] flex items-center justify-center text-white text-xs font-bold overflow-hidden cursor-pointer"
          >
            {currentUser.avatar_url ? (
              <img
                src={currentUser.avatar_url}
                alt={currentUser.display_name}
                className="w-full h-full object-cover"
              />
            ) : currentUser.display_name.startsWith('+') ? (
              <User className="w-4 h-4 text-[#818CF8]" />
            ) : (
              currentUser.display_name.charAt(0).toUpperCase()
            )}
          </button>
          <button
            onClick={onSignOut}
            title="Sign Out"
            className="w-10 h-10 flex items-center justify-center rounded-full text-[#8E95A5] hover:bg-[#232631] hover:text-red-400 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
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
              className="w-8 h-8 rounded-full bg-[#6366F1] hover:bg-[#818CF8] text-white flex items-center justify-center transition cursor-pointer"
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight mt-2">
            {nav === 'people'
              ? 'People'
              : nav === 'groups'
              ? 'Groups'
              : nav === 'calls'
              ? 'Calls'
              : 'Chats'}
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
                    ? 'bg-[#6366F1]/20 text-[#818CF8]'
                    : 'bg-[#1E212B] text-[#8E95A5] hover:text-white'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setNav('groups')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                  nav === 'groups'
                    ? 'bg-[#6366F1]/20 text-[#818CF8]'
                    : 'bg-[#1E212B] text-[#8E95A5] hover:text-white'
                }`}
              >
                Groups
              </button>
            </div>
          )}
        </div>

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
                        className="p-2.5 rounded-full bg-[#2a3942] text-[#00a884] hover:bg-[#00a884] hover:text-[#111b21] transition cursor-pointer"
                      >
                        <Phone className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onStartCallFromList(chat, 'video')}
                        title="Video Call"
                        className="p-2.5 rounded-full bg-[#2a3942] text-[#00a884] hover:bg-[#00a884] hover:text-[#111b21] transition cursor-pointer"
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
                          <span className="text-[11px] text-[#00a884] shrink-0 ml-2">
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
    </div>
  );
}
