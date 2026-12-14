'use client';

import React from 'react';
import { MessageCircle, Users, UserSearch, PhoneCall, Settings } from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: 'chats' | 'groups' | 'people' | 'calls';
<<<<<<< HEAD
  unreadCount: number;
=======
  chatsCount: number;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  onSelectTab: (tab: 'chats' | 'groups' | 'people' | 'calls') => void;
  onOpenSettings: () => void;
}

export default function MobileBottomNav({
  activeTab,
<<<<<<< HEAD
  unreadCount,
=======
  chatsCount,
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  onSelectTab,
  onOpenSettings,
}: MobileBottomNavProps) {
  return (
    <div className="md:hidden px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1 bg-transparent shrink-0">
<<<<<<< HEAD
      <nav className="bg-[var(--bg-panel)]/95 backdrop-blur-md border border-[var(--border-subtle)] rounded-full shadow-2xl px-2 py-1.5 flex items-center justify-around">
        <button
          onClick={() => onSelectTab('chats')}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium transition cursor-pointer ${
            activeTab === 'chats'
              ? 'text-[var(--text-primary)]'
              : 'text-[var(--text-muted)]'
=======
      <nav className="bg-[#202c33]/95 backdrop-blur-md border border-[#2a3942] rounded-full shadow-2xl px-2 py-1.5 flex items-center justify-around">
        <button
          onClick={() => onSelectTab('chats')}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium transition cursor-pointer ${
            activeTab === 'chats' ? 'text-white' : 'text-[#8E95A5]'
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          }`}
        >
          <div className="relative">
            <MessageCircle className="w-5 h-5" />
<<<<<<< HEAD
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-[var(--accent)] text-[var(--accent-text)] text-[9px] font-bold px-1 rounded-full min-w-[15px] text-center">
                {unreadCount > 99 ? '99+' : unreadCount}
=======
            {chatsCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-white text-black text-[9px] font-bold px-1 rounded-full">
                {chatsCount}
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              </span>
            )}
          </div>
          <span>Chats</span>
        </button>

        <button
          onClick={() => onSelectTab('groups')}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium transition cursor-pointer ${
<<<<<<< HEAD
            activeTab === 'groups'
              ? 'text-[var(--text-primary)]'
              : 'text-[var(--text-muted)]'
=======
            activeTab === 'groups' ? 'text-white' : 'text-[#8696a0]'
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          }`}
        >
          <Users className="w-5 h-5" />
          <span>Groups</span>
        </button>

        <button
          onClick={() => onSelectTab('people')}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium transition cursor-pointer ${
<<<<<<< HEAD
            activeTab === 'people'
              ? 'text-[var(--text-primary)]'
              : 'text-[var(--text-muted)]'
=======
            activeTab === 'people' ? 'text-white' : 'text-[#8696a0]'
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          }`}
        >
          <UserSearch className="w-5 h-5" />
          <span>People</span>
        </button>

        <button
          onClick={() => onSelectTab('calls')}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium transition cursor-pointer ${
<<<<<<< HEAD
            activeTab === 'calls'
              ? 'text-[var(--text-primary)]'
              : 'text-[var(--text-muted)]'
=======
            activeTab === 'calls' ? 'text-white' : 'text-[#8696a0]'
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          }`}
        >
          <PhoneCall className="w-5 h-5" />
          <span>Calls</span>
        </button>

        <button
          onClick={onOpenSettings}
<<<<<<< HEAD
          className="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition cursor-pointer"
=======
          className="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium text-[#8696a0] hover:text-white transition cursor-pointer"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
        >
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </button>
      </nav>
    </div>
  );
}
