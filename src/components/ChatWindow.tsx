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
  Smile,
  Mic,
  Square,
  Reply,
  Trash2,
  Check,
  CheckCheck,
  X,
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
  const [showEmoji, setShowEmoji] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [reactions, setReactions] = useState<Record<string, string[]>>({});
  const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set());
  const [readByOther, setReadByOther] = useState<boolean>(false);
  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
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
      : otherUser?.last_seen
      ? `Last seen ${new Date(otherUser.last_seen).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })}`
      : 'Offline';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // Typing indicator & real read receipt channel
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
      .on('broadcast', { event: 'read_receipt' }, ({ payload }) => {
        if (payload.userId !== currentUser.id) {
          setReadByOther(true);
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          channel.send({
            type: 'broadcast',
            event: 'read_receipt',
            payload: { userId: currentUser.id },
          });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [chat.id, currentUser.id, messages.length]);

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
      const finalContent = replyTo
        ? `↩ ${replyTo.sender?.display_name || 'Message'}: "${replyTo.content.slice(0, 40)}"\n${text.trim()}`
        : text.trim();
      await onSendMessage(finalContent);
      setText('');
      setReplyTo(null);
      setShowEmoji(false);
    } finally {
      setSending(false);
    }
  };

  const toggleVoiceRecording = async () => {
    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setUploading(true);
        try {
          const path = `${chat.id}/voice-${Date.now()}.webm`;
          const { error } = await supabase.storage
            .from('dingdong-media')
            .upload(path, blob);
          if (!error) {
            const { data: urlData } = supabase.storage
              .from('dingdong-media')
              .getPublicUrl(path);
            await onSendMessage('Voice message', urlData.publicUrl, 'file');
          }
        } finally {
          setUploading(false);
        }
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecording(true);
    } catch (err) {
      console.error('Microphone access denied:', err);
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
    <div className="flex-1 flex flex-col h-full min-h-0 bg-[#0B0D12]">
      {/* Header */}
      <header className="px-4 py-3 bg-[#16181F] border-b border-[#232631] flex items-center justify-between shrink-0">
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
      <div
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-2.5"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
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
                  msg.media_url.endsWith('.webm') ? (
                    <audio controls src={msg.media_url} className="max-w-full mb-1" />
                  ) : /\.(mp4|mov|m4v)(\?|$)/i.test(msg.media_url) ? (
                    <video
                      controls
                      playsInline
                      src={msg.media_url}
                      className="rounded-lg max-h-64 w-full mb-1.5"
                    />
                  ) : (
                    <a
                      href={msg.media_url}
                      target="_blank"
                      rel="noreferrer"
                      className="underline text-zinc-300 block mb-1"
                    >
                      📎 {msg.content || 'Download file'}
                    </a>
                  )
                )}

                {msg.content && msg.message_type === 'text' && (
                  <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                )}

                <div className="flex items-center justify-end gap-1 mt-1">
                  <span className="text-[10px] text-white/60">
                    {new Date(msg.created_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  {isMe &&
                    (readByOther ? (
                      <CheckCheck className="w-3.5 h-3.5 text-sky-400" />
                    ) : otherUser?.is_online ? (
                      <CheckCheck className="w-3.5 h-3.5 text-zinc-400" />
                    ) : (
                      <Check className="w-3.5 h-3.5 text-zinc-400" />
                    ))}
                </div>
              </div>

              {/* Quick Actions: Reply, React, Delete (visible on hover/focus) */}
              <div className="flex opacity-0 group-hover:opacity-100 focus-within:opacity-100 items-center gap-1.5 mt-1 px-2 py-0.5 rounded-full bg-[#16181F] border border-[#232631] transition">
                {['👍', '❤️', '😂', '😮'].map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() =>
                      setReactions((prev) => ({
                        ...prev,
                        [msg.id]: [...(prev[msg.id] || []), emoji],
                      }))
                    }
                    className="text-xs hover:scale-125 transition cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setReplyTo(msg)}
                  title="Reply"
                  className="p-1 text-[#8696a0] hover:text-white cursor-pointer"
                >
                  <Reply className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeletedIds((prev) => new Set(prev).add(msg.id))
                  }
                  title="Delete"
                  className="p-1 text-[#8696a0] hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {reactions[msg.id]?.length > 0 && (
                <div className="flex gap-1 mt-0.5 px-2 py-0.5 rounded-full bg-[#202c33] text-xs">
                  {reactions[msg.id].map((r, i) => (
                    <span key={i}>{r}</span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Reply Preview */}
      {replyTo && (
        <div className="px-4 py-2 bg-[#182229] border-t border-[#222e35] flex items-center justify-between text-xs text-[#aebac1]">
          <span className="truncate">
            Replying to <strong>{replyTo.sender?.display_name || 'Message'}</strong>:{' '}
            {replyTo.content}
          </span>
          <button
            type="button"
            onClick={() => setReplyTo(null)}
            className="p-1 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Quick Emoji & Sticker Picker */}
      {showEmoji && (
        <div className="px-4 py-2.5 bg-[#16181F] border-t border-[#232631] flex flex-wrap gap-2.5">
          {['😀', '😂', '❤️', '👍', '🔥', '🎉', '🙏', '😮', '😢', '👏', '🥳', '💯', '🤝', '✨'].map(
            (em) => (
              <button
                key={em}
                type="button"
                onClick={() => setText((prev) => prev + em)}
                className="text-xl hover:scale-125 transition cursor-pointer"
              >
                {em}
              </button>
            )
          )}
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="px-3 py-2.5 bg-[#16181F] border-t border-[#232631] flex items-center gap-2 shrink-0 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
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

        <button
          type="button"
          onClick={() => setShowEmoji((v) => !v)}
          title="Emoji"
          className="p-2.5 rounded-2xl text-[#8696a0] hover:text-white transition cursor-pointer"
        >
          <Smile className="w-5 h-5" />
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

        {text.trim() ? (
          <button
            type="submit"
            disabled={sending}
            className="p-2.5 rounded-2xl bg-white hover:bg-zinc-200 text-black transition disabled:opacity-40 cursor-pointer"
          >
            <Send className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={toggleVoiceRecording}
            title={recording ? 'Stop recording' : 'Record voice message'}
            className={`p-2.5 rounded-2xl transition cursor-pointer ${
              recording
                ? 'bg-red-600 text-white animate-pulse'
                : 'bg-white text-black hover:bg-zinc-200'
            }`}
          >
            {recording ? <Square className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
        )}
      </form>
    </div>
  );
}
