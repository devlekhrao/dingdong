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
  Image as ImageIcon,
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
      {/* Far-Left WhatsApp Navigation Rail (Desktop/Tablet) */}
      <nav className="hidden md:flex w-16 lg:w-44 bg-[#1d1f1f] border-r border-[#2a2d2d] flex-col justify-between py-3 px-2 shrink-0">
        <div className="space-y-1">
          <button
            onClick={() => setNav('chats')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
              nav === 'chats'
                ? 'bg-[#2c2f2f] text-white'
                : 'text-[#aebac1] hover:bg-[#252828] hover:text-white'
            }`}
          >
            <MessageCircle className="w-5 h-5 shrink-0" />
            <span className="hidden lg:inline flex-1 text-left">Chats</span>
            {chats.length > 0 && (
              <span className="hidden lg:inline text-xs text-[#aebac1]">
                {chats.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setNav('groups')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
              nav === 'groups'
                ? 'bg-[#2c2f2f] text-white'
                : 'text-[#aebac1] hover:bg-[#252828] hover:text-white'
            }`}
          >
            <Users className="w-5 h-5 shrink-0" />
            <span className="hidden lg:inline flex-1 text-left">Groups</span>
          </button>

          <button
            onClick={() => setNav('people')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
              nav === 'people'
                ? 'bg-[#2c2f2f] text-white'
                : 'text-[#aebac1] hover:bg-[#252828] hover:text-white'
            }`}
          >
            <Phone className="w-5 h-5 shrink-0" />
            <span className="hidden lg:inline flex-1 text-left">People</span>
          </button>

          <button
            onClick={onOpenCreateGroup}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#aebac1] hover:bg-[#252828] hover:text-white transition cursor-pointer"
          >
            <ImageIcon className="w-5 h-5 shrink-0" />
            <span className="hidden lg:inline flex-1 text-left">New Group</span>
          </button>
        </div>

        {/* Bottom Profile & Sign Out */}
        <div className="space-y-1 border-t border-[#2a2d2d] pt-3">
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="w-8 h-8 rounded-full bg-[#00a884] flex items-center justify-center text-white text-xs font-bold shrink-0">
              {currentUser.display_name.charAt(0).toUpperCase()}
            </div>
            <span className="hidden lg:inline text-sm text-white font-medium truncate">
              {currentUser.display_name}
            </span>
          </div>
          <button
            onClick={onOpenSettings}
            title="Settings"
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#aebac1] hover:bg-[#252828] hover:text-white transition cursor-pointer"
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">Settings</span>
          </button>
          <button
            onClick={onSignOut}
            title="Sign Out"
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#aebac1] hover:bg-[#252828] hover:text-red-400 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">Sign Out</span>
          </button>
        </div>
      </nav>

      {/* Middle Chat List Pane */}
      <aside className="flex-1 md:w-80 lg:w-88 bg-[#111b21] border-r border-[#222e35] flex flex-col h-full">
        {/* Header */}
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <button
            onClick={onOpenCreateGroup}
            title="More options"
            className="p-2 rounded-full text-[#aebac1] hover:bg-[#202c33] transition cursor-pointer"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold text-white">
            {nav === 'people'
              ? 'People'
              : nav === 'groups'
              ? 'Groups'
              : nav === 'calls'
              ? 'Calls'
              : 'Chats'}
          </h1>
          <button
            onClick={() => setNav(nav === 'people' ? 'chats' : 'people')}
            title="New Chat"
            className="w-8 h-8 rounded-full bg-[#00a884] hover:bg-[#06cf9c] text-[#111b21] flex items-center justify-center transition cursor-pointer"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Search Pill */}
        <div className="px-3 py-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8696a0] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="w-full pl-10 pr-4 py-2 rounded-full bg-[#202c33] text-sm text-white placeholder-[#8696a0] focus:outline-none"
            />
          </div>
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
                          chat.type === 'group' ? 'bg-[#00a884]' : 'bg-[#2a3942]'
                        }`}
                      >
                        {chat.type === 'group' ? (
                          <Users className="w-5 h-5" />
                        ) : (
                          title.charAt(0).toUpperCase()
                        )}
                      </div>
                      {online && (
                        <Circle className="w-3 h-3 fill-[#25D366] text-[#111b21] absolute bottom-0 right-0" />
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
