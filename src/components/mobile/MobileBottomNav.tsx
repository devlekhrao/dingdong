'use client';

import React from 'react';
import { MessageCircle, Users, UserSearch, PhoneCall, Settings } from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: 'chats' | 'groups' | 'people' | 'calls';
  unreadCount: number;
  onSelectTab: (tab: 'chats' | 'groups' | 'people' | 'calls') => void;
  onOpenSettings: () => void;
}

export default function MobileBottomNav({
  activeTab,
  unreadCount,
  onSelectTab,
  onOpenSettings,
}: MobileBottomNavProps) {
  return (
    <div className="md:hidden px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1 bg-transparent shrink-0">
      <nav className="bg-[var(--bg-panel)]/95 backdrop-blur-md border border-[var(--border-subtle)] rounded-full shadow-2xl px-2 py-1.5 flex items-center justify-around">
        <button
          onClick={() => onSelectTab('chats')}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium transition cursor-pointer ${
            activeTab === 'chats'
              ? 'text-[var(--text-primary)]'
              : 'text-[var(--text-muted)]'
          }`}
        >
          <div className="relative">
            <MessageCircle className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-[var(--accent)] text-[var(--accent-text)] text-[9px] font-bold px-1 rounded-full min-w-[15px] text-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </div>
          <span>Chats</span>
        </button>

        <button
          onClick={() => onSelectTab('groups')}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium transition cursor-pointer ${
            activeTab === 'groups'
              ? 'text-[var(--text-primary)]'
              : 'text-[var(--text-muted)]'
          }`}
        >
          <Users className="w-5 h-5" />
          <span>Groups</span>
        </button>

        <button
          onClick={() => onSelectTab('people')}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium transition cursor-pointer ${
            activeTab === 'people'
              ? 'text-[var(--text-primary)]'
              : 'text-[var(--text-muted)]'
          }`}
        >
          <UserSearch className="w-5 h-5" />
          <span>People</span>
        </button>

        <button
          onClick={() => onSelectTab('calls')}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium transition cursor-pointer ${
            activeTab === 'calls'
              ? 'text-[var(--text-primary)]'
              : 'text-[var(--text-muted)]'
          }`}
        >
          <PhoneCall className="w-5 h-5" />
          <span>Calls</span>
        </button>

        <button
          onClick={onOpenSettings}
          className="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition cursor-pointer"
        >
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </button>
      </nav>
    </div>
  );
}
