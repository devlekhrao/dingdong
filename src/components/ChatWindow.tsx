'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Chat, Message, Profile, CallType } from '@/types/dingdong';
import { supabase } from '@/lib/supabase';
import {
  Phone,
  Video,
  Send,
  Plus,
  UserPlus,
  ArrowLeft,
  Users,
  Loader2,
} from 'lucide-react';
import ContactProfileView from '@/components/ContactProfileView';

interface ChatWindowProps {
  currentUser: Profile;
  chat: Chat;
  messages: Message[];
  onSendMessage: (content: string, mediaUrl?: string, type?: 'text' | 'image' | 'file') => Promise<void>;
  onStartCall: (callType: CallType) => void;
  onOpenInvite: () => void;
  onBack?: () => void;
}

export default function ChatWindow({
  currentUser,
  chat,
  messages,
  onSendMessage,
  onStartCall,
  onOpenInvite,
  onBack,
}: ChatWindowProps) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const otherUser =
    chat.type === 'direct'
      ? chat.members?.find((m) => m.id !== currentUser.id)
      : undefined;

  const title =
    chat.type === 'group'
      ? chat.name || 'Unnamed Group'
      : otherUser?.display_name || 'Direct Chat';

  const subtitle =
    chat.type === 'group'
      ? `${chat.members?.length || 1} members`
      : otherUser?.is_online
      ? 'Online'
      : 'Offline';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // Typing indicator channel
  useEffect(() => {
    const channel = supabase.channel(`typing:${chat.id}`);
    channel
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (payload.userId === currentUser.id) return;
        setTypingUsers((prev) =>
          prev.includes(payload.name) ? prev : [...prev, payload.name]
        );
        setTimeout(() => {
          setTypingUsers((prev) => prev.filter((n) => n !== payload.name));
        }, 2500);
      })
      .subscribe();

    if (showProfile && otherUser) {
    return (
      <ContactProfileView
        profile={otherUser}
        messages={messages}
        onBack={() => setShowProfile(false)}
        onStartCall={(type) => {
          setShowProfile(false);
          onStartCall(type);
        }}
      />
    );
  }

  return () => {
      supabase.removeChannel(channel);
    };
  }, [chat.id, currentUser.id]);

  const broadcastTyping = () => {
    if (typingTimeoutRef.current) return;
    supabase.channel(`typing:${chat.id}`).send({
      type: 'broadcast',
      event: 'typing',
      payload: { userId: currentUser.id, name: currentUser.display_name },
    });
    typingTimeoutRef.current = setTimeout(() => {
      typingTimeoutRef.current = null;
    }, 1500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await onSendMessage(text.trim());
      setText('');
    } finally {
      setSending(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `${chat.id}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from('dingdong-media')
        .upload(path, file);
      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('dingdong-media')
        .getPublicUrl(path);

      const isImage = file.type.startsWith('image/');
      await onSendMessage(
        isImage ? '' : file.name,
        urlData.publicUrl,
        isImage ? 'image' : 'file'
      );
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (showProfile && otherUser) {
    return (
      <ContactProfileView
        profile={otherUser}
        messages={messages}
        onBack={() => setShowProfile(false)}
        onStartCall={(type) => {
          setShowProfile(false);
          onStartCall(type);
        }}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-[#0b141a]">
      {/* Header */}
      <header className="px-4 py-3 bg-[#202c33] border-b border-[#222e35] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold shrink-0 ${
              chat.type === 'group' ? 'bg-indigo-600' : 'bg-emerald-700'
            }`}
          >
            {chat.type === 'group' ? (
              <Users className="w-5 h-5" />
            ) : (
              title.charAt(0).toUpperCase()
            )}
          </div>
          <button
            type="button"
            onClick={() => otherUser && setShowProfile(true)}
            className="min-w-0 text-left cursor-pointer"
          >
            <h2 className="font-semibold text-white truncate text-sm hover:underline">
              {title}
            </h2>
            <p className="text-xs text-emerald-400 truncate">
              {typingUsers.length > 0
                ? `${typingUsers.join(', ')} typing...`
                : subtitle}
            </p>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {chat.type === 'group' && (
            <button
              onClick={onOpenInvite}
              title="Invite Members"
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <UserPlus className="w-5 h-5" />
            </button>
          )}
          <button
            onClick={() => onStartCall('audio')}
            title="Audio Call"
            className="p-2 rounded-lg text-slate-300 hover:text-emerald-400 hover:bg-slate-800 transition cursor-pointer"
          >
            <Phone className="w-5 h-5" />
          </button>
          <button
            onClick={() => onStartCall('video')}
            title="Video Call"
            className="p-2 rounded-lg text-slate-300 hover:text-emerald-400 hover:bg-slate-800 transition cursor-pointer"
          >
            <Video className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-3">
        {messages.map((msg) => {
          const isMe = msg.sender_id === currentUser.id;
          if (msg.message_type === 'system') {
            if (showProfile && otherUser) {
    return (
      <ContactProfileView
        profile={otherUser}
        messages={messages}
        onBack={() => setShowProfile(false)}
        onStartCall={(type) => {
          setShowProfile(false);
          onStartCall(type);
        }}
      />
    );
  }

  return (
              <div key={msg.id} className="flex justify-center">
                <span className="text-xs bg-slate-800/80 text-slate-400 px-3 py-1 rounded-full">
                  {msg.content}
                </span>
              </div>
            );
          }

          if (showProfile && otherUser) {
    return (
      <ContactProfileView
        profile={otherUser}
        messages={messages}
        onBack={() => setShowProfile(false)}
        onStartCall={(type) => {
          setShowProfile(false);
          onStartCall(type);
        }}
      />
    );
  }

  return (
            <div
              key={msg.id}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm shadow ${
                  isMe
                    ? 'bg-[#005c4b] text-[#e9edef] rounded-br-sm'
                    : 'bg-[#202c33] text-[#e9edef] rounded-bl-sm'
                }`}
              >
                {!isMe && chat.type === 'group' && (
                  <p className="text-[11px] font-semibold text-emerald-400 mb-1">
                    {msg.sender?.display_name || 'Member'}
                  </p>
                )}

                {msg.message_type === 'image' && msg.media_url && (
                  <img
                    src={msg.media_url}
                    alt="Attachment"
                    className="rounded-lg max-h-64 object-cover mb-1.5"
                  />
                )}

                {msg.message_type === 'file' && msg.media_url && (
                  <a
                    href={msg.media_url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline text-emerald-300 block mb-1"
                  >
                    📎 {msg.content || 'Download file'}
                  </a>
                )}

                {msg.content && msg.message_type === 'text' && (
                  <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                )}

                <p className="text-[10px] text-white/60 text-right mt-1">
                  {new Date(msg.created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="px-3 py-2.5 bg-[#202c33] flex items-center gap-2 shrink-0 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileUpload}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          title="Add attachment"
          className="p-2.5 rounded-2xl bg-[#2a3942] text-[#e9edef] hover:text-white hover:bg-[#374852] transition cursor-pointer"
        >
          {uploading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Plus className="w-5 h-5" />
          )}
        </button>

        <input
          type="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            broadcastTyping();
          }}
          placeholder="Type a message"
          className="flex-1 px-4 py-2.5 rounded-lg bg-[#2a3942] text-[#e9edef] placeholder-[#8696a0] text-sm focus:outline-none"
        />

        <button
          type="submit"
          disabled={!text.trim() || sending}
          className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition disabled:opacity-40 cursor-pointer"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
