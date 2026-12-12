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
  ChevronDown,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Camera,
  Headphones,
  Info,
  Search,
  Pin,
  Pencil,
  MessageSquare,
} from 'lucide-react';
import ContactProfileView from '@/components/ContactProfileView';

interface ChatWindowProps {
  currentUser: Profile;
  chat: Chat;
  messages: Message[];
  onSendMessage: (content: string, mediaUrl?: string, type?: 'text' | 'image' | 'file') => Promise<void>;
  onStartCall: (callType: CallType) => void;
  onOpenInvite: () => void;
  onDeleteChat?: (chatId: string) => Promise<void>;
  onRemoveMember?: (chatId: string, userId: string) => Promise<void>;
  onBack?: () => void;
}

export default function ChatWindow({
  currentUser,
  chat,
  messages,
  onSendMessage,
  onStartCall,
  onOpenInvite,
  onDeleteChat,
  onRemoveMember,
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
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [roomSearch, setRoomSearch] = useState('');
  const [pinnedMsg, setPinnedMsg] = useState<Message | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedText, setEditedText] = useState<Record<string, string>>({});
  const [editDraft, setEditDraft] = useState('');
  const [threadParent, setThreadParent] = useState<Message | null>(null);
  const [threadReplies, setThreadReplies] = useState<Record<string, string[]>>({});
  const [threadInput, setThreadInput] = useState('');
  const [emojiTab, setEmojiTab] = useState<'emojis' | 'stickers' | 'gifs'>('emojis');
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
    <div className="flex-1 flex h-full min-h-0 bg-[#0B0D12]">
      <div className="flex-1 flex flex-col h-full min-h-0">
      {/* Header */}
      <header className="relative z-20 px-4 py-3 bg-[#16181F] border-b border-[#232631] flex items-center justify-between shrink-0">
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
            className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold shrink-0 overflow-hidden ${
              chat.type === 'group' ? 'bg-[#27272A]' : 'bg-[#27272A]'
            }`}
          >
            {chat.type === 'group' ? (
              <Users className="w-5 h-5 text-zinc-300" />
            ) : otherUser?.avatar_url ? (
              <img
                src={otherUser.avatar_url}
                alt={title}
                className="w-full h-full object-cover"
              />
            ) : title.startsWith('+') ? (
              <Users className="w-5 h-5 text-zinc-400" />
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
            <p className="text-xs text-zinc-400 truncate">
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
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <Video className="w-5 h-5" />
          </button>
          <button
            onClick={() => setShowSearch((v) => !v)}
            title="Search Messages"
            className={`p-2 rounded-lg transition cursor-pointer ${
              showSearch
                ? 'bg-white text-black'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            onClick={() => {
              setThreadParent(null);
              setShowRightPanel((v) => !v);
            }}
            title="Room Info"
            className={`p-2 rounded-lg transition cursor-pointer ${
              showRightPanel
                ? 'bg-white text-black'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Info className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* In-Room Search Bar */}
      {showSearch && (
        <div className="px-4 py-2 bg-[#111318] border-b border-[#232631] flex items-center gap-2">
          <Search className="w-4 h-4 text-zinc-400" />
          <input
            type="text"
            value={roomSearch}
            onChange={(e) => setRoomSearch(e.target.value)}
            placeholder="Search in this room..."
            className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
          />
          {roomSearch && (
            <button
              type="button"
              onClick={() => setRoomSearch('')}
              className="text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      )}

      {/* Pinned Message Banner */}
      {pinnedMsg && (
        <div className="px-4 py-2 bg-[#16181F] border-b border-[#232631] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Pin className="w-3.5 h-3.5 text-white shrink-0" />
            <span className="text-zinc-300 truncate">{pinnedMsg.content}</span>
          </div>
          <button
            type="button"
            onClick={() => setPinnedMsg(null)}
            className="text-zinc-500 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Messages */}
      <div
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-2.5"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        {messages
          .filter(
            (m) =>
              !roomSearch.trim() ||
              m.content.toLowerCase().includes(roomSearch.toLowerCase())
          )
          .map((msg) => {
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
              className={`group relative flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[75%] rounded-2xl text-sm shadow ${
                  msg.message_type === 'image' ? 'p-1.5' : 'px-3.5 py-2'
                } ${
                  isMe
                    ? 'bg-[#27272A] text-white rounded-br-sm'
                    : 'bg-[#18181B] text-zinc-100 rounded-bl-sm'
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
                    onClick={() => setLightboxUrl(msg.media_url)}
                    className="rounded-xl max-h-64 object-cover mb-1.5 cursor-pointer hover:opacity-95 transition"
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
                  editingId === msg.id ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={editDraft}
                        onChange={(e) => setEditDraft(e.target.value)}
                        className="px-2 py-1 rounded bg-black/40 text-white text-xs focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setEditedText((prev) => ({ ...prev, [msg.id]: editDraft }));
                          setEditingId(null);
                        }}
                        className="text-xs text-white font-semibold cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap break-words">
                      {editedText[msg.id] ?? msg.content}
                      {editedText[msg.id] && (
                        <span className="text-[10px] text-zinc-400 ml-1">(edited)</span>
                      )}
                    </p>
                  )
                )}

                <div className="flex items-center justify-end gap-1.5 mt-1">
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
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenuId(openMenuId === msg.id ? null : msg.id)
                    }
                    title="Message options"
                    className="p-0.5 rounded-full text-zinc-300 hover:text-white hover:bg-black/30 transition cursor-pointer"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Floating Emoji Pill + Dropdown Menu (overlay, no layout shift) */}
              {openMenuId === msg.id && (
                <div className={`absolute top-full mt-1 z-30 flex flex-col gap-1.5 ${isMe ? 'right-0 items-end' : 'left-0 items-start'}`}>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#18181B] border border-[#27272A] shadow-xl">
                    {['👍', '❤️', '😂', '😮', '😢', '🙏'].map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => {
                          setReactions((prev) => ({
                            ...prev,
                            [msg.id]: [...(prev[msg.id] || []), emoji],
                          }));
                          setOpenMenuId(null);
                        }}
                        className="text-base hover:scale-125 transition cursor-pointer"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                  <div className="w-40 rounded-xl bg-[#18181B] border border-[#27272A] shadow-xl py-1 text-xs text-zinc-200">
                    <button
                      type="button"
                      onClick={() => {
                        setReplyTo(msg);
                        setOpenMenuId(null);
                      }}
                      className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-[#27272A] cursor-pointer"
                    >
                      <Reply className="w-3.5 h-3.5" /> Reply
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPinnedMsg(msg);
                        setOpenMenuId(null);
                      }}
                      className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-[#27272A] cursor-pointer"
                    >
                      <Pin className="w-3.5 h-3.5" /> Pin
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowRightPanel(false);
                        setThreadParent(msg);
                        setOpenMenuId(null);
                      }}
                      className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-[#27272A] cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Thread
                    </button>
                    {isMe && msg.message_type === 'text' && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(msg.id);
                          setEditDraft(editedText[msg.id] ?? msg.content);
                          setOpenMenuId(null);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-[#27272A] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(msg.content || '');
                        setOpenMenuId(null);
                      }}
                      className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-[#27272A] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeletedIds((prev) => new Set(prev).add(msg.id));
                        setOpenMenuId(null);
                      }}
                      className="w-full px-3 py-2 flex items-center gap-2.5 text-red-400 hover:bg-[#27272A] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              )}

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

      {/* Floating Emoji, Stickers & GIFs Popover */}
      {showEmoji && (
        <div className="relative">
          <div className="absolute bottom-1 left-3 z-30 w-80 rounded-2xl bg-[#18181B] border border-[#27272A] shadow-2xl p-3 space-y-2.5">
            <div className="flex gap-2 border-b border-[#27272A] pb-2">
              <button
                type="button"
                onClick={() => setEmojiTab('emojis')}
                className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                  emojiTab === 'emojis' ? 'bg-white text-black' : 'text-zinc-400'
                }`}
              >
                Emojis
              </button>
              <button
                type="button"
                onClick={() => setEmojiTab('stickers')}
                className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                  emojiTab === 'stickers' ? 'bg-white text-black' : 'text-zinc-400'
                }`}
              >
                Stickers
              </button>
              <button
                type="button"
                onClick={() => setEmojiTab('gifs')}
                className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                  emojiTab === 'gifs' ? 'bg-white text-black' : 'text-zinc-400'
                }`}
              >
                GIFs
              </button>
            </div>
            {emojiTab === 'emojis' ? (
              <div className="grid grid-cols-8 gap-1.5 max-h-48 overflow-y-auto">
                {[
                  '😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇',
                  '🙂','😉','😍','🥰','😘','😋','😛','😜','🤪','😎',
                  '🤩','🥳','😏','😒','😞','😔','😟','😕','🙁','😢',
                  '😭','😤','😠','😡','🤯','😳','🥵','🥶','😱','😨',
                  '👍','👎','👏','🙌','🤝','🙏','❤️','🧡','💛','💚',
                  '💙','💜','🖤','🤍','💯','🔥','✨','🎉','🎊','🚀',
                ].map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setText((prev) => prev + em)}
                    className="text-xl p-1 rounded-lg hover:bg-[#27272A] transition cursor-pointer"
                  >
                    {em}
                  </button>
                ))}
              </div>
            ) : emojiTab === 'stickers' ? (
              <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
                {['🎉', '🔥', '💯', '🚀', '❤️‍🔥', '🥳', '😎', '🙏', '👏', '😂', '🫶', '✨'].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={async () => {
                        setShowEmoji(false);
                        await onSendMessage(st);
                      }}
                      className="text-3xl p-2 rounded-xl hover:bg-[#27272A] transition cursor-pointer"
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {[
                  'https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif',
                  'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif',
                  'https://media.giphy.com/media/26u4cqiYI30juCOGY/giphy.gif',
                  'https://media.giphy.com/media/xT5LMHxhOfscxPfIfm/giphy.gif',
                ].map((gifUrl) => (
                  <button
                    key={gifUrl}
                    type="button"
                    onClick={async () => {
                      setShowEmoji(false);
                      await onSendMessage('', gifUrl, 'image');
                    }}
                    className="rounded-xl overflow-hidden hover:opacity-80 transition cursor-pointer"
                  >
                    <img src={gifUrl} alt="GIF" className="w-full h-20 object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Vertical Attachment Menu (SVG Icons) */}
      {showAttachMenu && (
        <div className="relative">
          <div className="absolute bottom-1 left-3 z-30 w-52 rounded-2xl bg-[#18181B] border border-[#27272A] shadow-2xl py-1.5 text-sm text-zinc-200">
            <button
              type="button"
              onClick={() => {
                if (fileInputRef.current) {
                  fileInputRef.current.accept = '*/*';
                  fileInputRef.current.removeAttribute('capture');
                  fileInputRef.current.click();
                }
                setShowAttachMenu(false);
              }}
              className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-[#27272A] transition cursor-pointer text-left"
            >
              <FileText className="w-4 h-4 text-zinc-400" /> Document
            </button>
            <button
              type="button"
              onClick={() => {
                if (fileInputRef.current) {
                  fileInputRef.current.accept = 'image/*,video/*';
                  fileInputRef.current.removeAttribute('capture');
                  fileInputRef.current.click();
                }
                setShowAttachMenu(false);
              }}
              className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-[#27272A] transition cursor-pointer text-left"
            >
              <ImageIcon className="w-4 h-4 text-zinc-400" /> Photos &amp; videos
            </button>
            <button
              type="button"
              onClick={() => {
                if (fileInputRef.current) {
                  fileInputRef.current.accept = 'image/*';
                  fileInputRef.current.setAttribute('capture', 'environment');
                  fileInputRef.current.click();
                }
                setShowAttachMenu(false);
              }}
              className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-[#27272A] transition cursor-pointer text-left"
            >
              <Camera className="w-4 h-4 text-zinc-400" /> Camera
            </button>
            <button
              type="button"
              onClick={() => {
                if (fileInputRef.current) {
                  fileInputRef.current.accept = 'audio/*';
                  fileInputRef.current.removeAttribute('capture');
                  fileInputRef.current.click();
                }
                setShowAttachMenu(false);
              }}
              className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-[#27272A] transition cursor-pointer text-left"
            >
              <Headphones className="w-4 h-4 text-zinc-400" /> Audio
            </button>
          </div>
        </div>
      )}

      {/* Unified Pill Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="px-3 py-2.5 bg-[#0B0D12] shrink-0 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-full bg-[#1E212B] border border-[#2A2E3B]">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileUpload}
          />
          <button
            type="button"
            onClick={() => {
              setShowEmoji(false);
              setShowAttachMenu((v) => !v);
            }}
            disabled={uploading}
            title="Add attachment"
            className="p-2 rounded-full text-zinc-300 hover:text-white hover:bg-[#2A2E3B] transition cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Plus className="w-5 h-5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowAttachMenu(false);
              setShowEmoji((v) => !v);
            }}
            title="Emoji"
            className="p-2 rounded-full text-zinc-300 hover:text-white hover:bg-[#2A2E3B] transition cursor-pointer"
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
            className="flex-1 px-2 py-1.5 bg-transparent text-white placeholder-zinc-500 text-sm focus:outline-none"
          />

          {text.trim() ? (
            <button
              type="submit"
              disabled={sending}
              className="p-2 rounded-full bg-white hover:bg-zinc-200 text-black transition disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={toggleVoiceRecording}
              title={recording ? 'Stop recording' : 'Record voice message'}
              className={`p-2 rounded-full transition cursor-pointer ${
                recording
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'text-zinc-300 hover:text-white hover:bg-[#2A2E3B]'
              }`}
            >
              {recording ? (
                <Square className="w-4 h-4" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>
          )}
        </div>
      </form>
      {/* Photo Lightbox Viewer */}
      {lightboxUrl && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col">
          <div className="px-4 py-3 flex items-center justify-end gap-3">
            <a
              href={lightboxUrl}
              download
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-full text-zinc-300 hover:bg-zinc-800 hover:text-white"
              title="Download"
            >
              <Download className="w-5 h-5" />
            </a>
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              className="p-2 rounded-full text-zinc-300 hover:bg-zinc-800 hover:text-white cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div
            className="flex-1 flex items-center justify-center p-4"
            onClick={() => setLightboxUrl(null)}
          >
            <img
              src={lightboxUrl}
              alt="Full view"
              className="max-h-[85vh] max-w-full object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
      </div>

      {/* Element-Style Thread Side Panel */}
      {threadParent && (
        <aside className="hidden lg:flex w-80 bg-[#111318] border-l border-[#232631] flex-col h-full p-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#232631]">
            <h3 className="text-sm font-semibold text-white">Thread</h3>
            <button
              type="button"
              onClick={() => setThreadParent(null)}
              className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="py-3 border-b border-[#232631] text-xs text-zinc-300">
            <p className="font-semibold text-white mb-1">
              {threadParent.sender?.display_name || 'Message'}
            </p>
            <p>{threadParent.content}</p>
          </div>
          <div className="flex-1 overflow-y-auto py-3 space-y-2">
            {(threadReplies[threadParent.id] || []).map((rep, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-[#18181B] text-xs text-zinc-200"
              >
                {rep}
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!threadInput.trim()) return;
              setThreadReplies((prev) => ({
                ...prev,
                [threadParent.id]: [
                  ...(prev[threadParent.id] || []),
                  threadInput.trim(),
                ],
              }));
              setThreadInput('');
            }}
            className="flex gap-2 pt-2 border-t border-[#232631]"
          >
            <input
              type="text"
              value={threadInput}
              onChange={(e) => setThreadInput(e.target.value)}
              placeholder="Reply in thread..."
              className="flex-1 px-3 py-2 rounded-full bg-[#1E212B] text-xs text-white focus:outline-none"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-full bg-white text-black text-xs font-semibold cursor-pointer"
            >
              Send
            </button>
          </form>
        </aside>
      )}

      {/* Element-Style Right Room Info Panel */}
      {showRightPanel && (
        <aside className="hidden lg:flex w-72 bg-[#111318] border-l border-[#232631] flex-col h-full overflow-y-auto p-4 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Room Info</h3>
            <button
              type="button"
              onClick={() => setShowRightPanel(false)}
              className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-col items-center text-center py-2">
            <div className="w-16 h-16 rounded-full bg-[#27272A] flex items-center justify-center text-white text-xl font-bold mb-2">
              {title.charAt(0).toUpperCase()}
            </div>
            <p className="font-semibold text-white text-sm">{title}</p>
            <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>
          </div>
          {chat.type === 'group' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-400">
                  Members ({chat.members?.length || 0})
                </span>
                <button
                  type="button"
                  onClick={onOpenInvite}
                  className="text-xs text-white hover:underline cursor-pointer"
                >
                  + Invite
                </button>
              </div>
              <div className="space-y-1.5">
                {(chat.members || []).map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 text-xs text-zinc-300 py-1"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-6 h-6 rounded-full bg-[#27272A] flex items-center justify-center text-[10px] font-bold shrink-0">
                        {m.display_name.charAt(0).toUpperCase()}
                      </div>
                      <span className="truncate">{m.display_name}</span>
                    </div>
                    {m.id !== currentUser.id && onRemoveMember && (
                      <button
                        type="button"
                        onClick={() => onRemoveMember(chat.id, m.id)}
                        title="Remove member"
                        className="text-zinc-500 hover:text-red-400 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {onDeleteChat && (
            <button
              type="button"
              onClick={() => onDeleteChat(chat.id)}
              className="w-full py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold transition cursor-pointer"
            >
              {chat.type === 'group' ? 'Delete / Leave Group' : 'Delete Chat'}
            </button>
          )}
        </aside>
      )}
    </div>
  );
}
