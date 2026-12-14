'use client';

<<<<<<< HEAD
import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Chat,
  Message,
  MessageType,
  Profile,
  CallType,
} from '@/types/dingdong';
import { supabase } from '@/lib/supabase';
import type { RealtimeChannel } from '@supabase/supabase-js';
=======
import React, { useState, useEffect, useRef } from 'react';
import { Chat, Message, Profile, CallType } from '@/types/dingdong';
import { supabase } from '@/lib/supabase';
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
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
<<<<<<< HEAD
  Lock,
  Clock,
  AlertCircle,
} from 'lucide-react';
import ContactProfileView from '@/components/ContactProfileView';

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

=======
} from 'lucide-react';
import ContactProfileView from '@/components/ContactProfileView';

>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
interface ChatWindowProps {
  currentUser: Profile;
  chat: Chat;
  messages: Message[];
<<<<<<< HEAD
  threadMessages: Record<string, Message[]>;
  hasMoreMessages: boolean;
  loadingMore: boolean;
  onlineUserIds: Set<string>;
  enterToSend: boolean;
  readReceiptsEnabled: boolean;
  onLoadOlderMessages: () => Promise<void>;
  onSendMessage: (
    content: string,
    mediaUrl?: string,
    type?: Exclude<MessageType, 'system'>,
    opts?: { replyToId?: string; threadParentId?: string; retryTempId?: string }
  ) => Promise<void>;
  onEditMessage: (messageId: string, newContent: string) => Promise<void>;
  onDeleteMessage: (messageId: string) => Promise<void>;
  onToggleReaction: (messageId: string, emoji: string) => Promise<void>;
  onPinMessage: (chatId: string, messageId: string | null) => Promise<void>;
  onStartCall: (callType: CallType) => void;
  onOpenInvite: () => void;
  onLeaveOrHideChat: (chatId: string) => Promise<void>;
  onDeleteGroupForAll?: (chatId: string) => Promise<void>;
=======
  onSendMessage: (content: string, mediaUrl?: string, type?: 'text' | 'image' | 'file') => Promise<void>;
  onStartCall: (callType: CallType) => void;
  onOpenInvite: () => void;
  onDeleteChat?: (chatId: string) => Promise<void>;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  onRemoveMember?: (chatId: string, userId: string) => Promise<void>;
  onBack?: () => void;
}

<<<<<<< HEAD
function pickSupportedAudioMime(): { mimeType: string; ext: string } {
  if (typeof MediaRecorder === 'undefined') {
    return { mimeType: 'audio/webm', ext: 'webm' };
  }
  const candidates = [
    { mimeType: 'audio/webm;codecs=opus', ext: 'webm' },
    { mimeType: 'audio/webm', ext: 'webm' },
    { mimeType: 'audio/mp4', ext: 'm4a' },
    { mimeType: 'audio/ogg;codecs=opus', ext: 'ogg' },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: '', ext: 'webm' };
}

function formatDateDivider(isoDate: string): string {
  const d = new Date(isoDate);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((today - target) / 86_400_000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return d.toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
export default function ChatWindow({
  currentUser,
  chat,
  messages,
<<<<<<< HEAD
  threadMessages,
  hasMoreMessages,
  loadingMore,
  onlineUserIds,
  enterToSend,
  readReceiptsEnabled,
  onLoadOlderMessages,
  onSendMessage,
  onEditMessage,
  onDeleteMessage,
  onToggleReaction,
  onPinMessage,
  onStartCall,
  onOpenInvite,
  onLeaveOrHideChat,
  onDeleteGroupForAll,
=======
  onSendMessage,
  onStartCall,
  onOpenInvite,
  onDeleteChat,
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  onRemoveMember,
  onBack,
}: ChatWindowProps) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
<<<<<<< HEAD
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
=======
  const [showProfile, setShowProfile] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [reactions, setReactions] = useState<Record<string, string[]>>({});
  const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set());
  const [readByOther, setReadByOther] = useState<boolean>(false);
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [roomSearch, setRoomSearch] = useState('');
<<<<<<< HEAD
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [threadParent, setThreadParent] = useState<Message | null>(null);
  const [threadInput, setThreadInput] = useState('');
  const [emojiTab, setEmojiTab] = useState<'emojis' | 'stickers' | 'gifs'>('emojis');
  const [recording, setRecording] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const typingChannelRef = useRef<RealtimeChannel | null>(null);
  const typingThrottleRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typingClearTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );
=======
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
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59

  const otherUser =
    chat.type === 'direct'
      ? chat.members?.find((m) => m.id !== currentUser.id)
      : undefined;

<<<<<<< HEAD
  const isOtherOnline = otherUser
    ? onlineUserIds.has(otherUser.id) || otherUser.is_online
    : false;

  const isCurrentUserAdmin = useMemo(() => {
    const rec = chat.member_records?.find((m) => m.user_id === currentUser.id);
    return rec?.role === 'admin' || chat.created_by === currentUser.id;
  }, [chat.member_records, chat.created_by, currentUser.id]);

  const isE2eeVerified = Boolean(
    chat.type === 'direct' && otherUser?.public_key && currentUser.public_key
  );

=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  const title =
    chat.type === 'group'
      ? chat.name || 'Unnamed Group'
      : otherUser?.display_name || 'Direct Chat';

  const subtitle =
    chat.type === 'group'
      ? `${chat.members?.length || 1} members`
<<<<<<< HEAD
      : isOtherOnline
=======
      : otherUser?.is_online
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
      ? 'Online'
      : otherUser?.last_seen
      ? `Last seen ${new Date(otherUser.last_seen).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })}`
      : 'Offline';

<<<<<<< HEAD
  const pinnedMsg = useMemo(() => {
    if (!chat.pinned_message_id) return null;
    return (
      messages.find(
        (m) => m.id === chat.pinned_message_id && !m.deleted_at
      ) || null
    );
  }, [chat.pinned_message_id, messages]);

  const messageMap = useMemo(() => {
    const map = new Map<string, Message>();
    messages.forEach((m) => map.set(m.id, m));
    return map;
  }, [messages]);

  // Reset of per-chat UI state is handled cleanly via <ChatWindow key={activeChat.id} />

  // Scroll to bottom when new message arrives at the end
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, chat.id]);

  // Escape key closes popovers & lightboxes
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenuId(null);
        setShowEmoji(false);
        setShowAttachMenu(false);
        setLightboxUrl(null);
        setEditingId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Stable typing indicator channel (never recreated on messages.length!)
  useEffect(() => {
    const clearTimers = typingClearTimersRef.current;
    const channel = supabase.channel(`typing:${chat.id}`);
    typingChannelRef.current = channel;

    channel
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (!payload || payload.userId === currentUser.id) return;
        const name = String(payload.name || 'Someone');
        setTypingUsers((prev) => (prev.includes(name) ? prev : [...prev, name]));

        const existing = clearTimers.get(name);
        if (existing) clearTimeout(existing);
        clearTimers.set(
          name,
          setTimeout(() => {
            setTypingUsers((prev) => prev.filter((n) => n !== name));
            clearTimers.delete(name);
          }, 2600)
        );
      })
      .subscribe();

    return () => {
      if (typingThrottleRef.current) {
        clearTimeout(typingThrottleRef.current);
        typingThrottleRef.current = null;
      }
      clearTimers.forEach((t) => clearTimeout(t));
      clearTimers.clear();
      typingChannelRef.current = null;
      supabase.removeChannel(channel);
    };
  }, [chat.id, currentUser.id]);

  const broadcastTyping = () => {
    if (typingThrottleRef.current || !typingChannelRef.current) return;
    typingChannelRef.current.send({
=======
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
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
      type: 'broadcast',
      event: 'typing',
      payload: { userId: currentUser.id, name: currentUser.display_name },
    });
<<<<<<< HEAD
    typingThrottleRef.current = setTimeout(() => {
      typingThrottleRef.current = null;
    }, 1500);
  };

  const submitTextMessage = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await onSendMessage(text.trim(), undefined, 'text', {
        replyToId: replyTo?.id,
      });
      setText('');
      setReplyTo(null);
      setShowEmoji(false);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Failed to send message.'
      );
=======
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
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    } finally {
      setSending(false);
    }
  };

<<<<<<< HEAD
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitTextMessage();
  };

  const toggleVoiceRecording = async () => {
    setUploadError(null);
=======
  const toggleVoiceRecording = async () => {
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
<<<<<<< HEAD
      const { mimeType, ext } = pickSupportedAudioMime();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
=======
      const recorder = new MediaRecorder(stream);
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
<<<<<<< HEAD
        const blob = new Blob(audioChunksRef.current, {
          type: mimeType || 'audio/webm',
        });
        if (blob.size === 0) return;
        setUploading(true);
        try {
          const path = `${chat.id}/voice-${Date.now()}.${ext}`;
          const { error } = await supabase.storage
            .from('dingdong-media')
            .upload(path, blob);
          if (error) throw error;
          const { data: urlData } = supabase.storage
            .from('dingdong-media')
            .getPublicUrl(path);
          await onSendMessage('Voice message', urlData.publicUrl, 'audio');
        } catch (err) {
          setUploadError(
            err instanceof Error ? err.message : 'Voice upload failed.'
          );
=======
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
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
        } finally {
          setUploading(false);
        }
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecording(true);
<<<<<<< HEAD
    } catch {
      setUploadError('Microphone permission denied or unavailable.');
=======
    } catch (err) {
      console.error('Microphone access denied:', err);
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
<<<<<<< HEAD
    setUploadError(null);

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError('File is too large. Maximum size is 25 MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'bin';
      const path = `${chat.id}/${Date.now()}-${crypto.randomUUID().slice(0, 6)}.${ext}`;
=======
    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `${chat.id}/${Date.now()}.${ext}`;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
      const { error } = await supabase.storage
        .from('dingdong-media')
        .upload(path, file);
      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('dingdong-media')
        .getPublicUrl(path);

<<<<<<< HEAD
      let msgType: Exclude<MessageType, 'system'> = 'file';
      if (file.type.startsWith('image/')) msgType = 'image';
      else if (file.type.startsWith('video/')) msgType = 'video';
      else if (file.type.startsWith('audio/')) msgType = 'audio';

      await onSendMessage(
        msgType === 'image' ? '' : file.name,
        urlData.publicUrl,
        msgType
      );
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Attachment upload failed.'
      );
=======
      const isImage = file.type.startsWith('image/');
      await onSendMessage(
        isImage ? '' : file.name,
        urlData.publicUrl,
        isImage ? 'image' : 'file'
      );
    } catch (err) {
      console.error('Upload failed:', err);
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

<<<<<<< HEAD
  const isMessageReadByOther = (msg: Message): boolean => {
    if (!readReceiptsEnabled) return false;
    const otherMembers = (chat.member_records || []).filter(
      (r) => r.user_id !== currentUser.id
    );
    if (otherMembers.length === 0) return false;
    const msgTime = new Date(msg.created_at).getTime();
    return otherMembers.some(
      (r) => r.last_read_at && new Date(r.last_read_at).getTime() >= msgTime
    );
  };

=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  if (showProfile && otherUser) {
    return (
      <ContactProfileView
        profile={otherUser}
        messages={messages}
<<<<<<< HEAD
        isE2eeVerified={isE2eeVerified}
=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
        onBack={() => setShowProfile(false)}
        onStartCall={(type) => {
          setShowProfile(false);
          onStartCall(type);
        }}
      />
    );
  }

<<<<<<< HEAD
  const visibleMessages = messages.filter(
    (m) =>
      !roomSearch.trim() ||
      (!m.deleted_at &&
        m.content.toLowerCase().includes(roomSearch.toLowerCase()))
  );

  return (
    <div className="flex-1 flex h-full min-h-0 bg-[var(--bg-app)] text-[var(--text-primary)] relative">
      <div className="flex-1 flex flex-col h-full min-h-0">
        {/* Header */}
        <header className="relative z-20 px-4 py-3 bg-[var(--bg-panel)] border-b border-[var(--border-subtle)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {onBack && (
              <button
                onClick={onBack}
                className="md:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div className="w-10 h-10 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center font-semibold shrink-0 overflow-hidden">
              {chat.type === 'group' ? (
                <Users className="w-5 h-5 text-[var(--text-muted)]" />
              ) : otherUser?.avatar_url ? (
                <img
                  src={otherUser.avatar_url}
                  alt={title}
                  className="w-full h-full object-cover"
                />
              ) : (
                title.charAt(0).toUpperCase()
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                if (chat.type === 'direct' && otherUser) {
                  setShowProfile(true);
                } else {
                  setThreadParent(null);
                  setShowRightPanel((v) => !v);
                }
              }}
              className="min-w-0 text-left cursor-pointer"
            >
              <h2 className="font-semibold text-sm hover:underline flex items-center gap-1.5 truncate">
                <span className="truncate">{title}</span>
                {isE2eeVerified && (
                  <Lock
                    className="w-3.5 h-3.5 text-[#00A884] shrink-0"
                    aria-label="End-to-end encrypted"
                  />
                )}
              </h2>
              <p className="text-xs text-[var(--text-muted)] truncate">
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
                className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition cursor-pointer"
              >
                <UserPlus className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={() => onStartCall('audio')}
              title="Audio Call"
              className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition cursor-pointer"
            >
              <Phone className="w-5 h-5" />
            </button>
            <button
              onClick={() => onStartCall('video')}
              title="Video Call"
              className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition cursor-pointer"
            >
              <Video className="w-5 h-5" />
            </button>
            <button
              onClick={() => setShowSearch((v) => !v)}
              title="Search Messages"
              className={`p-2 rounded-lg transition cursor-pointer ${
                showSearch
                  ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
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
                  ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              <Info className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* In-Room Search Bar */}
        {showSearch && (
          <div className="px-4 py-2 bg-[var(--bg-sidebar)] border-b border-[var(--border-subtle)] flex items-center gap-2">
            <Search className="w-4 h-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={roomSearch}
              onChange={(e) => setRoomSearch(e.target.value)}
              placeholder="Search in this chat..."
              className="flex-1 bg-transparent text-sm placeholder-[var(--text-muted)] focus:outline-none"
            />
            {roomSearch && (
              <button
                type="button"
                onClick={() => setRoomSearch('')}
                className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        )}

        {/* Pinned Message Banner */}
        {pinnedMsg && (
          <div className="px-4 py-2 bg-[var(--bg-panel)] border-b border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                document
                  .getElementById(`msg-${pinnedMsg.id}`)
                  ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="flex items-center gap-2 min-w-0 text-left cursor-pointer hover:underline"
            >
              <Pin className="w-3.5 h-3.5 text-[#00A884] shrink-0" />
              <span className="truncate">
                {pinnedMsg.content || 'Pinned attachment'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onPinMessage(chat.id, null)}
              title="Unpin"
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Upload / Send Error Banner */}
        {uploadError && (
          <div className="px-4 py-2 bg-red-500/15 border-b border-red-500/30 flex items-center justify-between text-xs text-red-400">
            <span>{uploadError}</span>
            <button
              type="button"
              onClick={() => setUploadError(null)}
              className="cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Messages */}
        <div
          onClick={() => {
            if (openMenuId) setOpenMenuId(null);
            if (showAttachMenu) setShowAttachMenu(false);
            if (showEmoji) setShowEmoji(false);
          }}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-2.5"
          style={{
            backgroundImage:
              'radial-gradient(rgba(128,128,128,0.08) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        >
          {hasMoreMessages && (
            <div className="flex justify-center pb-2">
              <button
                type="button"
                disabled={loadingMore}
                onClick={onLoadOlderMessages}
                className="px-4 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer disabled:opacity-50"
              >
                {loadingMore ? 'Loading...' : 'Load older messages'}
              </button>
            </div>
          )}

          {visibleMessages.map((msg, idx) => {
            const prevMsg = idx > 0 ? visibleMessages[idx - 1] : null;
            const showDateDivider =
              !prevMsg ||
              new Date(prevMsg.created_at).toDateString() !==
                new Date(msg.created_at).toDateString();

            const isMe = msg.sender_id === currentUser.id;
            if (msg.message_type === 'system') {
              return (
                <React.Fragment key={msg.id}>
                  {showDateDivider && (
                    <div className="flex justify-center my-2">
                      <span className="text-[11px] font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-muted)] px-3 py-0.5 rounded-full">
                        {formatDateDivider(msg.created_at)}
                      </span>
                    </div>
                  )}
                  <div id={`msg-${msg.id}`} className="flex justify-center">
                    <span className="text-xs bg-[var(--bg-elevated)] text-[var(--text-muted)] px-3 py-1 rounded-full">
                      {msg.content}
                    </span>
                  </div>
                </React.Fragment>
              );
            }

            const isDeleted = Boolean(msg.deleted_at);
            const quotedMsg =
              msg.reply_to ||
              (msg.reply_to_id ? messageMap.get(msg.reply_to_id) : undefined);

            // Group reactions by emoji
            const reactionGroups = new Map<
              string,
              { count: number; reactedByMe: boolean }
            >();
            (msg.reactions || []).forEach((r) => {
              const cur = reactionGroups.get(r.emoji) || {
                count: 0,
                reactedByMe: false,
              };
              cur.count += 1;
              if (r.user_id === currentUser.id) cur.reactedByMe = true;
              reactionGroups.set(r.emoji, cur);
            });

            const repliesCount =
              (threadMessages[msg.id]?.length ?? msg.thread_count) || 0;
            const readByPeer = isMe ? isMessageReadByOther(msg) : false;

            return (
              <React.Fragment key={msg.id}>
                {showDateDivider && (
                  <div className="flex justify-center my-2">
                    <span className="text-[11px] font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-muted)] px-3 py-0.5 rounded-full">
                      {formatDateDivider(msg.created_at)}
                    </span>
                  </div>
                )}
              <div
                id={`msg-${msg.id}`}
                className={`group relative flex flex-col ${
                  isMe ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[78%] sm:max-w-[70%] rounded-2xl text-sm shadow-sm ${
                    msg.message_type === 'image' && !isDeleted
                      ? 'p-1.5'
                      : 'px-3.5 py-2'
                  } ${
                    isMe
                      ? 'bg-[var(--bg-bubble-out)] text-[var(--bubble-out-text)] rounded-br-sm'
                      : 'bg-[var(--bg-bubble-in)] text-[var(--text-primary)] rounded-bl-sm border border-[var(--border-subtle)]'
                  }`}
                >
                  {!isMe && chat.type === 'group' && (
                    <p className="text-[11px] font-semibold text-[#00A884] mb-1">
                      {msg.sender?.display_name || 'Member'}
                    </p>
                  )}

                  {isDeleted ? (
                    <p className="italic text-xs opacity-70">
                      🚫 This message was deleted
                    </p>
                  ) : (
                    <>
                      {/* Reply Quote */}
                      {quotedMsg && (
                        <button
                          type="button"
                          onClick={() =>
                            document
                              .getElementById(`msg-${quotedMsg.id}`)
                              ?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'center',
                              })
                          }
                          className="w-full text-left mb-1.5 px-2.5 py-1.5 rounded-lg bg-black/20 border-l-2 border-[#00A884] text-xs cursor-pointer hover:bg-black/30 transition"
                        >
                          <p className="font-semibold text-[#00A884] truncate">
                            {quotedMsg.sender?.display_name || 'Message'}
                          </p>
                          <p className="opacity-80 truncate">
                            {quotedMsg.deleted_at
                              ? 'Deleted message'
                              : quotedMsg.content || 'Attachment'}
                          </p>
                        </button>
                      )}

                      {msg.message_type === 'image' && msg.media_url && (
                        <img
                          src={msg.media_url}
                          alt="Attachment"
                          onClick={() => setLightboxUrl(msg.media_url)}
                          className="rounded-xl max-h-64 object-cover mb-1.5 cursor-pointer hover:opacity-95 transition"
                        />
                      )}

                      {msg.message_type === 'video' && msg.media_url && (
                        <video
                          controls
                          playsInline
                          src={msg.media_url}
                          className="rounded-lg max-h-64 w-full mb-1.5"
                        />
                      )}

                      {msg.message_type === 'audio' && msg.media_url && (
                        <audio
                          controls
                          src={msg.media_url}
                          className="w-56 sm:w-64 max-w-full mb-1"
                        />
                      )}

                      {msg.message_type === 'file' && msg.media_url && (
                        /\.(mp4|mov|m4v)(\?|$)/i.test(msg.media_url) ? (
                          <video
                            controls
                            playsInline
                            src={msg.media_url}
                            className="rounded-lg max-h-64 w-full mb-1.5"
                          />
                        ) : /\.(mp3|wav|ogg|m4a|webm)(\?|$)/i.test(msg.media_url) ? (
                          <audio
                            controls
                            src={msg.media_url}
                            className="w-56 sm:w-64 max-w-full mb-1"
                          />
                        ) : (
                          <a
                            href={msg.media_url}
                            target="_blank"
                            rel="noreferrer"
                            className="underline opacity-90 block mb-1"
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
                              onKeyDown={async (e) => {
                                if (e.key === 'Enter' && editDraft.trim()) {
                                  await onEditMessage(msg.id, editDraft.trim());
                                  setEditingId(null);
                                }
                              }}
                              className="px-2 py-1 rounded bg-black/40 text-white text-xs focus:outline-none"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                if (!editDraft.trim()) return;
                                await onEditMessage(msg.id, editDraft.trim());
                                setEditingId(null);
                              }}
                              className="text-xs text-[#00A884] font-semibold cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="text-xs opacity-70 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap break-words">
                            {msg.content}
                            {msg.edited_at && (
                              <span className="text-[10px] opacity-60 ml-1.5">
                                (edited)
                              </span>
                            )}
                          </p>
                        )
                      )}
                    </>
                  )}

                  <div className="flex items-center justify-end gap-1.5 mt-1">
                    <span className="text-[10px] opacity-70">
                      {new Date(msg.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {isMe &&
                      !isDeleted &&
                      (msg.local_status === 'sending' ? (
                        <Clock className="w-3.5 h-3.5 opacity-60" />
                      ) : msg.local_status === 'failed' ? (
                        <button
                          type="button"
                          onClick={() =>
                            onSendMessage(
                              msg.content,
                              msg.media_url || undefined,
                              msg.message_type === 'system'
                                ? 'text'
                                : msg.message_type,
                              {
                                replyToId: msg.reply_to_id || undefined,
                                retryTempId: msg.id,
                              }
                            )
                          }
                          title="Failed to send — tap to retry"
                          className="text-red-400 hover:text-red-300 flex items-center gap-1 text-[10px] cursor-pointer"
                        >
                          <AlertCircle className="w-3.5 h-3.5" /> Retry
                        </button>
                      ) : readByPeer ? (
                        <CheckCheck className="w-3.5 h-3.5 text-sky-400" />
                      ) : isOtherOnline ? (
                        <CheckCheck className="w-3.5 h-3.5 opacity-60" />
                      ) : (
                        <Check className="w-3.5 h-3.5 opacity-60" />
                      ))}
                    {!isDeleted && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(openMenuId === msg.id ? null : msg.id);
                        }}
                        title="Message options"
                        className="p-0.5 rounded-full opacity-75 hover:opacity-100 hover:bg-black/20 transition cursor-pointer"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Floating Emoji Pill + Dropdown Menu */}
                {openMenuId === msg.id && !isDeleted && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`absolute top-full mt-1 z-30 flex flex-col gap-1.5 ${
                      isMe ? 'right-0 items-end' : 'left-0 items-start'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#18181B] border border-[#27272A] shadow-xl">
                      {['👍', '❤️', '😂', '😮', '😢', '🙏'].map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={async () => {
                            await onToggleReaction(msg.id, emoji);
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
                        onClick={async () => {
                          await onPinMessage(
                            chat.id,
                            chat.pinned_message_id === msg.id ? null : msg.id
                          );
                          setOpenMenuId(null);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-[#27272A] cursor-pointer"
                      >
                        <Pin className="w-3.5 h-3.5" />{' '}
                        {chat.pinned_message_id === msg.id ? 'Unpin' : 'Pin'}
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
                            setEditDraft(msg.content);
                            setOpenMenuId(null);
                          }}
                          className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-[#27272A] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                      )}
                      {msg.content && (
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(msg.content);
                            setOpenMenuId(null);
                          }}
                          className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-[#27272A] cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" /> Copy
                        </button>
                      )}
                      {isMe && (
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteMessage(msg.id);
                            setOpenMenuId(null);
                          }}
                          className="w-full px-3 py-2 flex items-center gap-2.5 text-red-400 hover:bg-[#27272A] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Reaction Pills + Thread Badge */}
                {(reactionGroups.size > 0 || repliesCount > 0) && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    {Array.from(reactionGroups.entries()).map(
                      ([emoji, info]) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => onToggleReaction(msg.id, emoji)}
                          className={`px-2 py-0.5 rounded-full text-xs flex items-center gap-1 border cursor-pointer transition ${
                            info.reactedByMe
                              ? 'bg-[#00A884]/25 border-[#00A884] text-[var(--text-primary)]'
                              : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                          }`}
                        >
                          <span>{emoji}</span>
                          {info.count > 1 && (
                            <span className="text-[10px]">{info.count}</span>
                          )}
                        </button>
                      )
                    )}
                    {repliesCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowRightPanel(false);
                          setThreadParent(msg);
                        }}
                        className="px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11px] text-[#00A884] hover:underline cursor-pointer"
                      >
                        {repliesCount}{' '}
                        {repliesCount === 1 ? 'reply' : 'replies'}
                      </button>
                    )}
                  </div>
                )}
              </div>
              </React.Fragment>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Reply Preview */}
        {replyTo && (
          <div className="px-4 py-2 bg-[var(--bg-panel)] border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span className="truncate">
              Replying to{' '}
              <strong className="text-[var(--text-primary)]">
                {replyTo.sender?.display_name || 'Message'}
              </strong>
              : {replyTo.content || 'Attachment'}
            </span>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="p-1 hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Floating Emoji, Stickers & GIFs Popover */}
        {showEmoji && (
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <div className="absolute bottom-1 left-3 z-30 w-80 rounded-2xl bg-[#18181B] border border-[#27272A] shadow-2xl p-3 space-y-2.5 text-white">
              <div className="flex gap-2 border-b border-[#27272A] pb-2">
                {(['emojis', 'stickers', 'gifs'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setEmojiTab(tab)}
                    className={`px-3 py-1 rounded-full text-xs font-medium capitalize cursor-pointer ${
                      emojiTab === tab
                        ? 'bg-white text-black'
                        : 'text-zinc-400'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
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

        {/* Floating Vertical Attachment Menu */}
        {showAttachMenu && (
          <div className="relative" onClick={(e) => e.stopPropagation()}>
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
          className="px-3 py-2.5 bg-[var(--bg-app)] shrink-0 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
        >
          <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-3xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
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
              className="p-2 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition cursor-pointer"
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
              className="p-2 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition cursor-pointer"
            >
              <Smile className="w-5 h-5" />
            </button>

            <textarea
              rows={1}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                broadcastTyping();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && enterToSend) {
                  e.preventDefault();
                  submitTextMessage();
                }
              }}
              placeholder="Type a message"
              className="flex-1 px-2 py-1.5 bg-transparent text-[var(--text-primary)] placeholder-[var(--text-muted)] text-sm focus:outline-none resize-none max-h-28"
            />

            {text.trim() ? (
              <button
                type="submit"
                disabled={sending}
                className="p-2 rounded-full bg-[var(--accent)] hover:opacity-90 text-[var(--accent-text)] transition disabled:opacity-40 cursor-pointer"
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
                    : 'bg-[var(--accent)] text-[var(--accent-text)] hover:opacity-90'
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

      {/* Responsive Thread Side Panel (Drawer on mobile, column on lg+) */}
      {threadParent && (
        <aside className="fixed inset-0 z-40 lg:static lg:inset-auto lg:w-80 bg-[var(--bg-sidebar)] border-l border-[var(--border-subtle)] flex flex-col h-full p-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
            <h3 className="text-sm font-semibold">Thread</h3>
            <button
              type="button"
              onClick={() => setThreadParent(null)}
              className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="py-3 border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
            <p className="font-semibold text-[var(--text-primary)] mb-1">
              {threadParent.sender?.display_name || 'Message'}
            </p>
            <p>{threadParent.content || 'Attachment'}</p>
          </div>
          <div className="flex-1 overflow-y-auto py-3 space-y-2">
            {(threadMessages[threadParent.id] || []).map((rep) => (
              <div
                key={rep.id}
                className="p-2.5 rounded-xl bg-[var(--bg-elevated)] text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#00A884]">
                    {rep.sender?.display_name || 'Member'}
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    {new Date(rep.created_at).toLocaleTimeString([], {
=======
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
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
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
                    ? 'bg-[#005C4B] text-white rounded-br-sm'
                    : 'bg-[#1E212B] text-zinc-100 rounded-bl-sm'
                }`}
              >
                {!isMe && chat.type === 'group' && (
                  <p className="text-[11px] font-semibold text-white mb-1">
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
                    <audio controls src={msg.media_url} className="w-56 sm:w-64 max-w-full mb-1" />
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
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
<<<<<<< HEAD
                </div>
                <p>{rep.content}</p>
=======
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
              className="p-2 rounded-full bg-[#00A884] hover:bg-[#06cf9c] text-white transition disabled:opacity-40 cursor-pointer"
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
                  : 'bg-[#00A884] text-white hover:bg-[#06cf9c]'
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
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              </div>
            ))}
          </div>
          <form
<<<<<<< HEAD
            onSubmit={async (e) => {
              e.preventDefault();
              if (!threadInput.trim()) return;
              const val = threadInput.trim();
              setThreadInput('');
              await onSendMessage(val, undefined, 'text', {
                threadParentId: threadParent.id,
              });
            }}
            className="flex gap-2 pt-2 border-t border-[var(--border-subtle)]"
=======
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
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          >
            <input
              type="text"
              value={threadInput}
              onChange={(e) => setThreadInput(e.target.value)}
              placeholder="Reply in thread..."
<<<<<<< HEAD
              className="flex-1 px-3 py-2 rounded-full bg-[var(--bg-elevated)] text-xs focus:outline-none"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-full bg-[#00A884] text-white text-xs font-semibold cursor-pointer"
=======
              className="flex-1 px-3 py-2 rounded-full bg-[#1E212B] text-xs text-white focus:outline-none"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-full bg-white text-black text-xs font-semibold cursor-pointer"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
            >
              Send
            </button>
          </form>
        </aside>
      )}

<<<<<<< HEAD
      {/* Responsive Right Room Info Panel */}
      {showRightPanel && (
        <aside className="fixed inset-0 z-40 lg:static lg:inset-auto lg:w-72 bg-[var(--bg-sidebar)] border-l border-[var(--border-subtle)] flex flex-col h-full overflow-y-auto p-4 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Room Info</h3>
            <button
              type="button"
              onClick={() => setShowRightPanel(false)}
              className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
=======
      {/* Element-Style Right Room Info Panel */}
      {showRightPanel && (
        <aside className="hidden lg:flex w-72 bg-[#111318] border-l border-[#232631] flex-col h-full overflow-y-auto p-4 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Room Info</h3>
            <button
              type="button"
              onClick={() => setShowRightPanel(false)}
              className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-col items-center text-center py-2">
<<<<<<< HEAD
            <div className="w-16 h-16 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center text-xl font-bold mb-2">
              {title.charAt(0).toUpperCase()}
            </div>
            <p className="font-semibold text-sm">{title}</p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">{subtitle}</p>
            {chat.description && (
              <p className="text-xs text-[var(--text-muted)] mt-2">
                {chat.description}
              </p>
            )}
          </div>

          {chat.type === 'group' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-muted)]">
=======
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
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                  Members ({chat.members?.length || 0})
                </span>
                <button
                  type="button"
                  onClick={onOpenInvite}
<<<<<<< HEAD
                  className="text-xs text-[#00A884] hover:underline cursor-pointer"
=======
                  className="text-xs text-white hover:underline cursor-pointer"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                >
                  + Invite
                </button>
              </div>
              <div className="space-y-1.5">
<<<<<<< HEAD
                {(chat.members || []).map((m) => {
                  const isAdmin =
                    chat.member_records?.find((r) => r.user_id === m.id)
                      ?.role === 'admin' || chat.created_by === m.id;
                  return (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 text-xs py-1"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-6 h-6 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center text-[10px] font-bold shrink-0">
                          {m.display_name.charAt(0).toUpperCase()}
                        </div>
                        <span className="truncate">{m.display_name}</span>
                        {isAdmin && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#00A884]/20 text-[#00A884]">
                            Admin
                          </span>
                        )}
                      </div>
                      {isCurrentUserAdmin &&
                        m.id !== currentUser.id &&
                        onRemoveMember && (
                          <button
                            type="button"
                            onClick={() => onRemoveMember(chat.id, m.id)}
                            title="Remove member"
                            className="text-[var(--text-muted)] hover:text-red-400 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                    </div>
                  );
                })}
=======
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
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              </div>
            </div>
          )}

<<<<<<< HEAD
          <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => onLeaveOrHideChat(chat.id)}
              className="w-full py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold transition cursor-pointer"
            >
              {chat.type === 'group' ? 'Leave Group' : 'Hide / Delete Chat'}
            </button>
            {chat.type === 'group' &&
              isCurrentUserAdmin &&
              onDeleteGroupForAll && (
                <button
                  type="button"
                  onClick={() => onDeleteGroupForAll(chat.id)}
                  className="w-full py-2.5 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-400 text-xs font-semibold transition cursor-pointer"
                >
                  Delete Group for Everyone
                </button>
              )}
          </div>
=======
          {onDeleteChat && (
            <button
              type="button"
              onClick={() => onDeleteChat(chat.id)}
              className="w-full py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold transition cursor-pointer"
            >
              {chat.type === 'group' ? 'Delete / Leave Group' : 'Delete Chat'}
            </button>
          )}
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
        </aside>
      )}
    </div>
  );
}
