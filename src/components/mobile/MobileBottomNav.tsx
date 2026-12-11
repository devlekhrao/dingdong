'use client';

import React from 'react';
import { MessageCircle, Users, Phone, Settings } from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: 'chats' | 'groups' | 'people';
  chatsCount: number;
  onSelectTab: (tab: 'chats' | 'groups' | 'people') => void;
  onOpenSettings: () => void;
}

export default function MobileBottomNav({
  activeTab,
  chatsCount,
  onSelectTab,
  onOpenSettings,
}: MobileBottomNavProps) {
  return (
    <nav className="md:hidden bg-[#111b21] border-t border-[#222e35] px-2 py-1.5 flex items-center justify-around shrink-0">
      <button
        onClick={() => onSelectTab('chats')}
        className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl text-[11px] font-medium transition ${
          activeTab === 'chats' ? 'text-[#00a884]' : 'text-[#8696a0]'
        }`}
      >
        <div className="relative">
          <MessageCircle className="w-5 h-5" />
          {chatsCount > 0 && (
            <span className="absolute -top-1.5 -right-2.5 bg-[#00a884] text-[#111b21] text-[9px] font-bold px-1 rounded-full">
              {chatsCount}
            </span>
          )}
        </div>
        <span>Chats</span>
      </button>

      <button
        onClick={() => onSelectTab('groups')}
        className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl text-[11px] font-medium transition ${
          activeTab === 'groups' ? 'text-[#00a884]' : 'text-[#8696a0]'
        }`}
      >
        <Users className="w-5 h-5" />
        <span>Groups</span>
      </button>

      <button
        onClick={() => onSelectTab('people')}
        className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl text-[11px] font-medium transition ${
          activeTab === 'people' ? 'text-[#00a884]' : 'text-[#8696a0]'
        }`}
      >
        <Phone className="w-5 h-5" />
        <span>People</span>
      </button>

      <button
        onClick={onOpenSettings}
        className="flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl text-[11px] font-medium text-[#8696a0] hover:text-white transition"
      >
        <Settings className="w-5 h-5" />
        <span>Settings</span>
      </button>
    </nav>
  );
}
