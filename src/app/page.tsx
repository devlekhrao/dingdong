'use client';

<<<<<<< HEAD
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  ensureSupabaseSession,
  clearSupabaseSessionBridge,
} from '@/lib/authBridge';
import {
  CallSignal,
  CallType,
  Chat,
  ChatMemberWithProfile,
  DEFAULT_USER_SETTINGS,
  Message,
  MessageReaction,
  MessageType,
  Profile,
  UserSettings,
} from '@/types/dingdong';
import AuthScreen from '@/components/AuthScreen';
=======
import React, { useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  CallSignal,
  CallType,
  Chat,
  Message,
  Profile,
} from '@/types/dingdong';
import AuthScreen from '@/components/AuthScreen';
import Sidebar from '@/components/Sidebar';
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
import ChatWindow from '@/components/ChatWindow';
import CreateGroupModal from '@/components/CreateGroupModal';
import InviteModal from '@/components/InviteModal';
import CallModal from '@/components/CallModal';
import SettingsView from '@/components/SettingsView';
<<<<<<< HEAD
import Sidebar, { NavTab } from '@/components/Sidebar';
import ServersWorkspace from '@/components/ServersWorkspace';
import {
  ExploreWorkspace,
  ShopWorkspace,
  BusinessWorkspace,
} from '@/components/PlatformWorkspaces';
import {
  ensureIdentityKeyPair,
  encryptMessage,
  decryptMessage,
} from '@/lib/e2ee';
=======
import { encryptMessage, decryptMessage } from '@/lib/e2ee';
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
import {
  requestNotificationPermission,
  showAppNotification,
} from '@/lib/notifications';
import {
<<<<<<< HEAD
  MessageSquareText,
  Loader2,
  Phone,
  Users,
  Contact,
} from 'lucide-react';

const PAGE_SIZE = 50;
const SAVED_ACCOUNTS_KEY = 'dingdong_saved_accounts';
const ACTIVE_PROFILE_KEY = 'dingdong_active_profile';

function loadSavedAccountsFromStorage(): Profile[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SAVED_ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as Profile[]) : [];
  } catch {
    return [];
  }
}

function saveAccountToStorage(profile: Profile): Profile[] {
  if (typeof window === 'undefined') return [profile];
  const existing = loadSavedAccountsFromStorage();
  const next = [profile, ...existing.filter((p) => p.id !== profile.id)];
  localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(next));
  localStorage.setItem(ACTIVE_PROFILE_KEY, JSON.stringify(profile));
  return next;
}

function normalizeSettings(raw?: Partial<UserSettings> | null): UserSettings {
  return {
    ...DEFAULT_USER_SETTINGS,
    ...(raw || {}),
  };
}

function applyThemeClass(theme: 'dark' | 'light') {
  if (typeof document === 'undefined') return;
  if (theme === 'light') {
    document.documentElement.classList.add('light-mode');
    document.documentElement.classList.remove('dark-mode');
  } else {
    document.documentElement.classList.remove('light-mode');
    document.documentElement.classList.add('dark-mode');
  }
}

export default function DingdongHome() {
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [savedAccounts, setSavedAccounts] = useState<Profile[]>([]);
  const [addingAccount, setAddingAccount] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);
  const [allUsers, setAllUsers] = useState<Profile[]>([]);
  const [onlineUserIds, setOnlineUserIds] = useState<Set<string>>(new Set());
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [threadMessages, setThreadMessages] = useState<
    Record<string, Message[]>
  >({});
  const [hasMoreMessages, setHasMoreMessages] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [activeNav, setActiveNav] = useState<NavTab>('chats');
=======
  MessageCircle,
  Loader2,
  Phone,
  Users,
  UserSearch,
  User,
  LogOut,
} from 'lucide-react';

export default function DingdongHome() {
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [allUsers, setAllUsers] = useState<Profile[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [e2eeEnabled, setE2eeEnabled] = useState(true);
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59

  const [activeCall, setActiveCall] = useState<{
    chatId: string;
    callType: CallType;
    isIncoming: boolean;
    incomingOffer?: CallSignal;
    remoteName: string;
  } | null>(null);

<<<<<<< HEAD
  const activeChatIdRef = useRef<string | null>(null);
  const activeCallRef = useRef(activeCall);
  const chatsRef = useRef<Chat[]>(chats);
  const settingsRef = useRef<UserSettings>(settings);
  const callChannelsRef = useRef<Map<string, RealtimeChannel>>(new Map());
  const callSignalHandlerRef = useRef<((sig: CallSignal) => void) | null>(null);

  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  useEffect(() => {
    activeCallRef.current = activeCall;
  }, [activeCall]);

  useEffect(() => {
    chatsRef.current = chats;
  }, [chats]);

  useEffect(() => {
    settingsRef.current = settings;
    applyThemeClass(settings.theme);
  }, [settings]);

  // Helper to get E2EE context for a chat (1:1 ECDH when peer has public_key)
  const getE2eeContext = useCallback(
    (chatId: string, user: Profile | null, chatList: Chat[]) => {
      if (!user) return undefined;
      const chat = chatList.find((c) => c.id === chatId);
      if (!chat || chat.type !== 'direct') {
        return { myUserId: user.id, peerPublicKey: null };
      }
      const other = chat.members?.find((m) => m.id !== user.id);
      return {
        myUserId: user.id,
        peerPublicKey: other?.public_key || null,
      };
    },
    []
  );

  // Sync user profile on login without overwriting existing custom display_name
  const syncProfile = useCallback(
    async (profileData: Partial<Profile> & { id: string }) => {
      const identity = await ensureIdentityKeyPair(profileData.id);
      const pubKey = identity?.publicKeyJwk || null;

      if (!isSupabaseConfigured) {
        const localUser: Profile = {
          id: profileData.id,
          display_name: profileData.display_name || 'Dingdong User',
          email: profileData.email || null,
          phone: profileData.phone || null,
          avatar_url: profileData.avatar_url || null,
          status_text: 'Hey there! I am using Dingdong.',
          public_key: pubKey,
          user_settings: DEFAULT_USER_SETTINGS,
          is_online: true,
          last_seen: new Date().toISOString(),
          created_at: new Date().toISOString(),
        };
        setCurrentUser(localUser);
        setSettings(DEFAULT_USER_SETTINGS);
        return;
      }

      const { data: existing } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', profileData.id)
        .maybeSingle();

      if (existing) {
        const updatePayload: Record<string, unknown> = {
          is_online: true,
          last_seen: new Date().toISOString(),
        };
        if (pubKey && !existing.public_key) {
          updatePayload.public_key = pubKey;
        }
        const { data: updated } = await supabase
          .from('profiles')
          .update(updatePayload)
          .eq('id', profileData.id)
          .select()
          .single();

        const finalProfile = (updated || existing) as Profile;
        setCurrentUser(finalProfile);
        setSavedAccounts(saveAccountToStorage(finalProfile));
        setSettings(normalizeSettings(finalProfile.user_settings));
        return;
      }

      const { data: inserted, error } = await supabase
        .from('profiles')
        .insert({
          id: profileData.id,
          display_name: profileData.display_name || 'Dingdong User',
          email: profileData.email || null,
          phone: profileData.phone || null,
          avatar_url: profileData.avatar_url || null,
          public_key: pubKey,
          is_online: true,
          last_seen: new Date().toISOString(),
        })
        .select()
        .single();

      if (!error && inserted) {
        const p = inserted as Profile;
        setCurrentUser(p);
        setSavedAccounts(saveAccountToStorage(p));
        setSettings(normalizeSettings(p.user_settings));
      }
    },
    []
  );

  // Listen to Supabase & Firebase auth + bridge Firebase ID token to Supabase JWT
  useEffect(() => {
    let mounted = true;
    let fbUnsub: (() => void) | undefined;
=======
  // Sync user profile to Supabase
  const syncProfile = useCallback(async (profileData: Partial<Profile> & { id: string }) => {
    if (!isSupabaseConfigured) {
      setCurrentUser({
        id: profileData.id,
        display_name: profileData.display_name || 'Dingdong User',
        email: profileData.email || null,
        phone: profileData.phone || null,
        avatar_url: profileData.avatar_url || null,
        status_text: 'Hey there! I am using Dingdong.',
        is_online: true,
        last_seen: new Date().toISOString(),
        created_at: new Date().toISOString(),
      });
      return;
    }

    const { data, error } = await supabase
      .from('profiles')
      .upsert(
        {
          ...profileData,
          is_online: true,
          last_seen: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select()
      .single();

    if (!error && data) {
      setCurrentUser(data as Profile);
    }
  }, []);

  // Listen to Supabase (Gmail) & Firebase (Phone) auth
  useEffect(() => {
    let mounted = true;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59

    const initAuth = async () => {
      if (isSupabaseConfigured) {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user && mounted) {
          const u = data.session.user;
          await syncProfile({
            id: u.id,
            display_name:
              u.user_metadata?.full_name ||
              u.email?.split('@')[0] ||
              'Dingdong User',
            email: u.email || null,
            avatar_url: u.user_metadata?.avatar_url || null,
          });
<<<<<<< HEAD
          if (mounted) setAuthLoading(false);
=======
          setAuthLoading(false);
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          return;
        }
      }

      if (isFirebaseConfigured && auth) {
<<<<<<< HEAD
        fbUnsub = onAuthStateChanged(auth, async (fbUser) => {
          if (fbUser && mounted) {
            try {
              if (isSupabaseConfigured) {
                await ensureSupabaseSession(fbUser);
              }
              await syncProfile({
                id: fbUser.uid,
                display_name:
                  fbUser.displayName || fbUser.phoneNumber || 'Dingdong User',
                phone: fbUser.phoneNumber || null,
              });
            } catch (err) {
              console.error('Auth bridge failed:', err);
            }
          }
          if (mounted) setAuthLoading(false);
        });
        return;
=======
        const unsub = onAuthStateChanged(auth, async (fbUser) => {
          if (fbUser && mounted) {
            await syncProfile({
              id: fbUser.uid,
              display_name:
                fbUser.displayName || fbUser.phoneNumber || 'Dingdong User',
              phone: fbUser.phoneNumber || null,
            });
          }
          if (mounted) setAuthLoading(false);
        });
        return () => unsub();
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
      }

      if (mounted) setAuthLoading(false);
    };

    initAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user && mounted) {
          const u = session.user;
          await syncProfile({
            id: u.id,
            display_name:
              u.user_metadata?.full_name ||
              u.email?.split('@')[0] ||
              'Dingdong User',
            email: u.email || null,
            avatar_url: u.user_metadata?.avatar_url || null,
          });
        }
      }
    );

    return () => {
      mounted = false;
<<<<<<< HEAD
      fbUnsub?.();
=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
      authListener.subscription.unsubscribe();
    };
  }, [syncProfile]);

<<<<<<< HEAD
  // Search/load discoverable users (capped, never blindly dumps unlimited table)
  const searchUsers = useCallback(async (query = '') => {
    if (!isSupabaseConfigured) return;
    let q = supabase
      .from('profiles')
      .select('id, display_name, email, phone, avatar_url, status_text, public_key, is_online, last_seen, created_at')
      .order('display_name', { ascending: true })
      .limit(50);

    if (query.trim()) {
      const clean = query.trim().replace(/[%_]/g, '');
      q = q.or(
        `display_name.ilike.%${clean}%,phone.ilike.%${clean}%,email.ilike.%${clean}%`
      );
    }

    const { data } = await q;
    if (data) {
      setAllUsers(data as Profile[]);
    }
  }, []);

  // Load chats, members, last_message & unread counts
  const loadChats = useCallback(async () => {
    if (!currentUser || !isSupabaseConfigured) return;

    const { data: myMemberRows } = await supabase
      .from('chat_members')
      .select('chat_id, role, last_read_at, hidden_at, joined_at')
      .eq('user_id', currentUser.id);

    const chatIds = (myMemberRows || []).map((r) => r.chat_id);
=======
  // Load users & chats
  const loadChatsAndUsers = useCallback(async () => {
    if (!currentUser || !isSupabaseConfigured) return;

    const { data: usersData } = await supabase
      .from('profiles')
      .select('*')
      .order('display_name', { ascending: true });
    if (usersData) {
      const seenPhones = new Set<string>();
      const uniqueUsers = (usersData as Profile[]).filter((u) => {
        const key = u.phone || u.email || u.id;
        if (seenPhones.has(key)) return false;
        seenPhones.add(key);
        return true;
      });
      setAllUsers(uniqueUsers);
    }

    const { data: memberRows } = await supabase
      .from('chat_members')
      .select('chat_id')
      .eq('user_id', currentUser.id);

    const chatIds = (memberRows || []).map((r) => r.chat_id);
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    if (chatIds.length === 0) {
      setChats([]);
      return;
    }

<<<<<<< HEAD
    const [{ data: chatsData }, { data: allMembers }, { data: recentMsgs }] =
      await Promise.all([
        supabase
          .from('chats')
          .select('*')
          .in('id', chatIds)
          .order('updated_at', { ascending: false }),
        supabase
          .from('chat_members')
          .select('chat_id, user_id, role, last_read_at, hidden_at, joined_at, profiles(*)')
          .in('chat_id', chatIds),
        supabase
          .from('messages')
          .select('*')
          .in('chat_id', chatIds)
          .is('thread_parent_id', null)
          .order('created_at', { ascending: false })
          .limit(Math.max(50, chatIds.length * 10)),
      ]);

    const myMemberMap = new Map(
      (myMemberRows || []).map((r) => [r.chat_id, r])
    );

    const hydrated: Chat[] = await Promise.all(
      (chatsData || []).map(async (c) => {
        const memberRecords = (allMembers || [])
          .filter((m) => m.chat_id === c.id)
          .map((m) => ({
            ...m,
            profiles: m.profiles as unknown as Profile,
          })) as ChatMemberWithProfile[];

        const members = memberRecords
          .map((m) => m.profiles)
          .filter(Boolean) as Profile[];

        const myRec = myMemberMap.get(c.id);
        const chatMsgs = (recentMsgs || []).filter(
          (m) => m.chat_id === c.id
        ) as Message[];

        const latestRaw = chatMsgs[0] || null;
        let lastMessage: Message | null = null;
        if (latestRaw) {
          const other =
            c.type === 'direct'
              ? members.find((m) => m.id !== currentUser.id)
              : undefined;
          const decrypted =
            latestRaw.message_type === 'text' && !latestRaw.deleted_at
              ? await decryptMessage(c.id, latestRaw.content, {
                  myUserId: currentUser.id,
                  peerPublicKey: other?.public_key || null,
                })
              : latestRaw.content;
          lastMessage = {
            ...latestRaw,
            content: decrypted,
            sender: members.find((m) => m.id === latestRaw.sender_id),
          };
        }

        const lastReadMs = myRec?.last_read_at
          ? new Date(myRec.last_read_at).getTime()
          : 0;
        const unreadCount = chatMsgs.filter(
          (m) =>
            m.sender_id !== currentUser.id &&
            !m.deleted_at &&
            new Date(m.created_at).getTime() > lastReadMs
        ).length;

        return {
          ...c,
          members,
          member_records: memberRecords,
          last_message: lastMessage,
          unread_count: c.id === activeChatIdRef.current ? 0 : unreadCount,
        } as Chat;
      })
    );

    // Filter out hidden 1:1 chats unless a newer message arrived after hidden_at
    const visibleChats = hydrated.filter((c) => {
      const myRec = myMemberMap.get(c.id);
      if (!myRec?.hidden_at) return true;
      if (!c.last_message) return false;
      return (
        new Date(c.last_message.created_at).getTime() >
        new Date(myRec.hidden_at).getTime()
      );
    });

    setChats(visibleChats);
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      void loadChats();
      void searchUsers();
      void requestNotificationPermission();
    });
    return () => {
      active = false;
    };
  }, [currentUser, loadChats, searchUsers]);

  // Supabase Realtime Presence (zero DB write storm on tab switches)
  useEffect(() => {
    if (!currentUser || !isSupabaseConfigured) return;

    const channel = supabase.channel('online-presence', {
      config: { presence: { key: currentUser.id } },
    });

    const syncOnlineIds = () => {
      const state = channel.presenceState();
      setOnlineUserIds(new Set(Object.keys(state)));
    };

    channel
      .on('presence', { event: 'sync' }, syncOnlineIds)
      .on('presence', { event: 'join' }, syncOnlineIds)
      .on('presence', { event: 'leave' }, syncOnlineIds)
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED' && settings.show_online) {
          await channel.track({
            user_id: currentUser.id,
            online_at: new Date().toISOString(),
          });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser, settings.show_online]);

  // Mark active chat as read in DB
  const markChatAsRead = useCallback(
    async (chatId: string) => {
      if (!currentUser || !isSupabaseConfigured) return;
      const nowIso = new Date().toISOString();
      setChats((prev) =>
        prev.map((c) => (c.id === chatId ? { ...c, unread_count: 0 } : c))
      );
      await supabase
        .from('chat_members')
        .update({ last_read_at: nowIso })
        .eq('chat_id', chatId)
        .eq('user_id', currentUser.id);
    },
    [currentUser]
  );

  // Hydrate messages with senders, reactions & decrypt text
  const hydrateMessages = useCallback(
    async (
      rawMessages: Message[],
      chatId: string,
      chatList: Chat[],
      user: Profile
    ): Promise<Message[]> => {
      if (rawMessages.length === 0) return [];
      const ids = rawMessages.map((m) => m.id);
      const { data: reactionRows } = await supabase
        .from('message_reactions')
        .select('*')
        .in('message_id', ids);

      const chat = chatList.find((c) => c.id === chatId);
      const e2eeCtx = getE2eeContext(chatId, user, chatList);

      return Promise.all(
        rawMessages.map(async (m) => {
          const decrypted =
            m.message_type === 'text' && !m.deleted_at
              ? await decryptMessage(chatId, m.content, e2eeCtx)
              : m.content;
          const sender =
            m.sender ||
            chat?.members?.find((mem) => mem.id === m.sender_id) ||
            undefined;
          const reactions = (reactionRows || []).filter(
            (r) => r.message_id === m.id
          ) as MessageReaction[];

          return {
            ...m,
            content: decrypted,
            sender,
            reactions,
          };
        })
      );
    },
    [getE2eeContext]
  );

  // Load initial messages & thread replies for activeChatId
  useEffect(() => {
    if (!activeChatId || !currentUser || !isSupabaseConfigured) {
      return;
    }

    let cancelled = false;

    const fetchActiveChat = async () => {
      const [{ data: mainDesc }, { data: threadData }] = await Promise.all([
        supabase
          .from('messages')
          .select('*, sender:profiles(*)')
          .eq('chat_id', activeChatId)
          .is('thread_parent_id', null)
          .order('created_at', { ascending: false })
          .limit(PAGE_SIZE),
        supabase
          .from('messages')
          .select('*, sender:profiles(*)')
          .eq('chat_id', activeChatId)
          .not('thread_parent_id', 'is', null)
          .order('created_at', { ascending: true }),
      ]);

      if (cancelled) return;

      const rawMain = ((mainDesc || []) as unknown as Message[]).reverse();
      setHasMoreMessages((mainDesc || []).length === PAGE_SIZE);

      const hydratedMain = await hydrateMessages(
        rawMain,
        activeChatId,
        chatsRef.current,
        currentUser
      );
      const hydratedThreads = await hydrateMessages(
        (threadData || []) as unknown as Message[],
        activeChatId,
        chatsRef.current,
        currentUser
      );

      if (cancelled) return;

      setMessages(hydratedMain);
      const groupedThreads: Record<string, Message[]> = {};
      hydratedThreads.forEach((tm) => {
        if (!tm.thread_parent_id) return;
        if (!groupedThreads[tm.thread_parent_id]) {
          groupedThreads[tm.thread_parent_id] = [];
        }
        groupedThreads[tm.thread_parent_id].push(tm);
      });
      setThreadMessages(groupedThreads);
      markChatAsRead(activeChatId);
    };

    fetchActiveChat();

    return () => {
      cancelled = true;
    };
  }, [activeChatId, currentUser, hydrateMessages, markChatAsRead]);

  const handleLoadOlderMessages = async () => {
    if (
      !activeChatId ||
      !currentUser ||
      loadingMore ||
      messages.length === 0
    ) {
      return;
    }
    setLoadingMore(true);
    try {
      const oldest = messages[0].created_at;
=======
    const { data: chatsData } = await supabase
      .from('chats')
      .select('*')
      .in('id', chatIds)
      .order('updated_at', { ascending: false });

    const { data: allMembers } = await supabase
      .from('chat_members')
      .select('chat_id, profiles(*)')
      .in('chat_id', chatIds);

    const hydrated: Chat[] = (chatsData || []).map((c) => {
      const members = (allMembers || [])
        .filter((m) => m.chat_id === c.id)
        .map((m) => m.profiles as unknown as Profile)
        .filter(Boolean);
      return { ...c, members };
    });

    const seenDirect = new Set<string>();
    const dedupedChats = hydrated.filter((c) => {
      if (c.type !== 'direct') return true;
      const other = c.members?.find((m) => m.id !== currentUser.id);
      if (!other) return true;
      if (seenDirect.has(other.id)) return false;
      seenDirect.add(other.id);
      return true;
    });

    setChats(dedupedChats);
  }, [currentUser]);

  useEffect(() => {
    loadChatsAndUsers();
    if (currentUser) {
      requestNotificationPermission();
    }
  }, [loadChatsAndUsers, currentUser]);

  // Real-time online / away presence
  useEffect(() => {
    if (!currentUser || !isSupabaseConfigured) return;

    const setPresence = (online: boolean) => {
      supabase
        .from('profiles')
        .update({ is_online: online, last_seen: new Date().toISOString() })
        .eq('id', currentUser.id)
        .then(() => {});
    };

    const onVis = () => setPresence(document.visibilityState === 'visible');
    const onUnload = () => setPresence(false);

    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('beforeunload', onUnload);

    const profileSub = supabase
      .channel('profiles-presence')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'profiles' },
        () => {
          loadChatsAndUsers();
        }
      )
      .subscribe();

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('beforeunload', onUnload);
      supabase.removeChannel(profileSub);
    };
  }, [currentUser, loadChatsAndUsers]);

  // Load messages for active chat & subscribe to realtime
  useEffect(() => {
    if (!activeChatId || !isSupabaseConfigured) {
      setMessages([]);
      return;
    }

    const fetchMessages = async () => {
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
      const { data } = await supabase
        .from('messages')
        .select('*, sender:profiles(*)')
        .eq('chat_id', activeChatId)
<<<<<<< HEAD
        .is('thread_parent_id', null)
        .lt('created_at', oldest)
        .order('created_at', { ascending: false })
        .limit(PAGE_SIZE);

      const rawOlder = ((data || []) as unknown as Message[]).reverse();
      setHasMoreMessages((data || []).length === PAGE_SIZE);

      const hydratedOlder = await hydrateMessages(
        rawOlder,
        activeChatId,
        chatsRef.current,
        currentUser
      );

      setMessages((prev) => {
        const seen = new Set(prev.map((m) => m.id));
        const uniqueOlder = hydratedOlder.filter((m) => !seen.has(m.id));
        return [...uniqueOlder, ...prev];
      });
    } finally {
      setLoadingMore(false);
    }
  };

  // Global Realtime subscriptions for messages, reactions, chats, and members
  useEffect(() => {
    if (!currentUser || !isSupabaseConfigured) return;

    const globalSub = supabase
      .channel(`user-sync:${currentUser.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        async (payload) => {
          const newMsg = payload.new as Message;
          const chat = chatsRef.current.find((c) => c.id === newMsg.chat_id);
          if (!chat) {
            // Possibly a newly created chat or re-appeared hidden chat
            loadChats();
            return;
          }

          const sender = chat.members?.find((m) => m.id === newMsg.sender_id);
          const e2eeCtx = getE2eeContext(
            newMsg.chat_id,
            currentUser,
            chatsRef.current
          );
          const decrypted =
            newMsg.message_type === 'text' && !newMsg.deleted_at
              ? await decryptMessage(newMsg.chat_id, newMsg.content, e2eeCtx)
              : newMsg.content;

          const hydratedMsg: Message = {
            ...newMsg,
            content: decrypted,
            sender,
            reactions: [],
          };

          if (newMsg.chat_id === activeChatIdRef.current) {
            if (newMsg.thread_parent_id) {
              setThreadMessages((prev) => {
                const existing = prev[newMsg.thread_parent_id!] || [];
                if (existing.some((m) => m.id === hydratedMsg.id)) return prev;
                return {
                  ...prev,
                  [newMsg.thread_parent_id!]: [...existing, hydratedMsg],
                };
              });
            } else {
              setMessages((prev) =>
                prev.some((m) => m.id === hydratedMsg.id)
                  ? prev
                  : [...prev, hydratedMsg]
              );
              if (newMsg.sender_id !== currentUser.id) {
                markChatAsRead(newMsg.chat_id);
              }
            }
          }

          // Update sidebar preview, unread count & sort order
          if (!newMsg.thread_parent_id) {
            setChats((prev) => {
              const updated = prev.map((c) => {
                if (c.id !== newMsg.chat_id) return c;
                const isCurrentOpen =
                  newMsg.chat_id === activeChatIdRef.current &&
                  document.visibilityState === 'visible';
                return {
                  ...c,
                  updated_at: newMsg.created_at,
                  last_message: hydratedMsg,
                  unread_count:
                    newMsg.sender_id !== currentUser.id && !isCurrentOpen
                      ? (c.unread_count || 0) + 1
                      : c.unread_count || 0,
                };
              });
              return [...updated].sort(
                (a, b) =>
                  new Date(b.updated_at).getTime() -
                  new Date(a.updated_at).getTime()
              );
            });
          }

          if (
            newMsg.sender_id !== currentUser.id &&
            (newMsg.chat_id !== activeChatIdRef.current ||
              document.visibilityState !== 'visible')
          ) {
            const senderName = sender?.display_name || 'New message';
            showAppNotification(
              senderName,
              newMsg.message_type === 'text' ? decrypted : 'Sent an attachment',
              {
                desktopAlerts: settingsRef.current.desktop_alerts,
                soundEnabled: settingsRef.current.sound_enabled,
              }
=======
        .order('created_at', { ascending: true });
      if (data) {
        const decrypted = await Promise.all(
          (data as unknown as Message[]).map(async (m) => ({
            ...m,
            content:
              m.message_type === 'text'
                ? await decryptMessage(activeChatId, m.content)
                : m.content,
          }))
        );
        setMessages(decrypted);
      }
    };

    fetchMessages();

    const msgChannel = supabase
      .channel(`messages:${activeChatId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `chat_id=eq.${activeChatId}`,
        },
        async (payload) => {
          const newMsg = payload.new as Message;
          const { data: sender } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', newMsg.sender_id)
            .single();
          const decryptedContent =
            newMsg.message_type === 'text'
              ? await decryptMessage(activeChatId, newMsg.content)
              : newMsg.content;
          setMessages((prev) => [
            ...prev,
            {
              ...newMsg,
              content: decryptedContent,
              sender: (sender as Profile) || undefined,
            },
          ]);
          if (newMsg.sender_id !== currentUser?.id) {
            const senderName = (sender as Profile)?.display_name || 'New message';
            showAppNotification(
              senderName,
              newMsg.message_type === 'text' ? decryptedContent : 'Sent an attachment'
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
            );
          }
        }
      )
<<<<<<< HEAD
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages' },
        async (payload) => {
          const updated = payload.new as Message;
          const e2eeCtx = getE2eeContext(
            updated.chat_id,
            currentUser,
            chatsRef.current
          );
          const decrypted =
            updated.message_type === 'text' && !updated.deleted_at
              ? await decryptMessage(updated.chat_id, updated.content, e2eeCtx)
              : updated.content;

          if (updated.chat_id === activeChatIdRef.current) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === updated.id
                  ? { ...m, ...updated, content: decrypted }
                  : m
              )
            );
          }
          setChats((prev) =>
            prev.map((c) =>
              c.id === updated.chat_id && c.last_message?.id === updated.id
                ? {
                    ...c,
                    last_message: {
                      ...c.last_message,
                      ...updated,
                      content: decrypted,
                    },
                  }
                : c
            )
          );
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'message_reactions' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const r = payload.new as MessageReaction;
            setMessages((prev) =>
              prev.map((m) => {
                if (m.id !== r.message_id) return m;
                const existing = m.reactions || [];
                if (
                  existing.some(
                    (x) => x.user_id === r.user_id && x.emoji === r.emoji
                  )
                ) {
                  return m;
                }
                return { ...m, reactions: [...existing, r] };
              })
            );
          } else if (payload.eventType === 'DELETE') {
            const r = payload.old as Partial<MessageReaction>;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === r.message_id
                  ? {
                      ...m,
                      reactions: (m.reactions || []).filter(
                        (x) =>
                          !(x.user_id === r.user_id && x.emoji === r.emoji)
                      ),
                    }
                  : m
              )
            );
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'chats' },
        (payload) => {
          const updated = payload.new as Partial<Chat> & { id: string };
          setChats((prev) =>
            prev.map((c) => (c.id === updated.id ? { ...c, ...updated } : c))
          );
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'chat_members' },
        (payload) => {
          if (payload.eventType === 'UPDATE') {
            const rec = payload.new as {
              chat_id: string;
              user_id: string;
              last_read_at: string;
            };
            setChats((prev) =>
              prev.map((c) => {
                if (c.id !== rec.chat_id) return c;
                return {
                  ...c,
                  member_records: (c.member_records || []).map((mr) =>
                    mr.user_id === rec.user_id
                      ? { ...mr, last_read_at: rec.last_read_at }
                      : mr
                  ),
                };
              })
            );
          } else {
            loadChats();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(globalSub);
    };
  }, [currentUser, getE2eeContext, loadChats, markChatAsRead]);

  // Unified Persistent Call Signaling Channels (prevents CallModal unmount collision)
  useEffect(() => {
    if (!currentUser || !isSupabaseConfigured) return;

    const currentMap = callChannelsRef.current;
    const activeChatIds = new Set(chats.map((c) => c.id));

    // Remove channels for chats no longer present
    for (const [cid, ch] of currentMap.entries()) {
      if (!activeChatIds.has(cid)) {
        supabase.removeChannel(ch);
        currentMap.delete(cid);
      }
    }

    // Add channels for new chats
    chats.forEach((chat) => {
      if (currentMap.has(chat.id)) return;
=======
      .subscribe();

    return () => {
      supabase.removeChannel(msgChannel);
    };
  }, [activeChatId]);

  // Listen for incoming calls on all user chats
  useEffect(() => {
    if (!currentUser || chats.length === 0 || !isSupabaseConfigured) return;

    const channels = chats.map((chat) => {
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
      const ch = supabase.channel(`calls:${chat.id}`);
      ch.on('broadcast', { event: 'signal' }, ({ payload }) => {
        const sig = payload as CallSignal;
        if (sig.fromUserId === currentUser.id) return;
<<<<<<< HEAD

        if (sig.type === 'offer') {
          if (activeCallRef.current) {
            ch.send({
              type: 'broadcast',
              event: 'signal',
              payload: {
                type: 'busy',
                callId: sig.callId,
                chatId: chat.id,
                callType: sig.callType,
                fromUserId: currentUser.id,
                fromUserName: currentUser.display_name,
              } satisfies CallSignal,
            });
            return;
          }

          showAppNotification(
            `Incoming ${sig.callType} call`,
            `${sig.fromUserName} is calling you on Dingdong`,
            {
              desktopAlerts: settingsRef.current.desktop_alerts,
              soundEnabled: settingsRef.current.sound_enabled,
            }
=======
        if (sig.type === 'offer' && !activeCall) {
          showAppNotification(
            `Incoming ${sig.callType} call`,
            `${sig.fromUserName} is calling you on Dingdong`
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          );
          setActiveCall({
            chatId: chat.id,
            callType: sig.callType,
            isIncoming: true,
            incomingOffer: sig,
            remoteName: sig.fromUserName,
          });
<<<<<<< HEAD
          return;
        }

        callSignalHandlerRef.current?.(sig);
      }).subscribe();

      currentMap.set(chat.id, ch);
    });
  }, [currentUser, chats]);

  // Cleanup all call channels only on unmount/signout
  useEffect(() => {
    const mapRef = callChannelsRef.current;
    return () => {
      for (const ch of mapRef.values()) {
        supabase.removeChannel(ch);
      }
      mapRef.clear();
    };
  }, []);

  const handleSendCallSignal = useCallback(
    (
      chatId: string,
      signal: Omit<CallSignal, 'fromUserId' | 'fromUserName' | 'chatId' | 'callType'>,
      callType: CallType
    ) => {
      if (!currentUser) return;
      const ch =
        callChannelsRef.current.get(chatId) ||
        supabase.channel(`calls:${chatId}`);
      ch.send({
        type: 'broadcast',
        event: 'signal',
        payload: {
          ...signal,
          chatId,
          callType,
          fromUserId: currentUser.id,
          fromUserName: currentUser.display_name,
        } satisfies CallSignal,
      });
    },
    [currentUser]
  );

  const registerSignalHandler = useCallback(
    (handler: (sig: CallSignal) => void) => {
      callSignalHandlerRef.current = handler;
      return () => {
        if (callSignalHandlerRef.current === handler) {
          callSignalHandlerRef.current = null;
        }
      };
    },
    []
  );
=======
        }
      }).subscribe();
      return ch;
    });

    return () => {
      channels.forEach((ch) => supabase.removeChannel(ch));
    };
  }, [currentUser, chats, activeCall]);
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59

  const handleStartDirectChat = async (otherUser: Profile) => {
    if (!currentUser || !isSupabaseConfigured) return;

<<<<<<< HEAD
    const directKey = [currentUser.id, otherUser.id].sort().join(':');
    const existing = chats.find(
      (c) =>
        c.type === 'direct' &&
        (c.direct_key === directKey ||
          c.members?.some((m) => m.id === otherUser.id))
=======
    // Check if direct chat already exists
    const existing = chats.find(
      (c) =>
        c.type === 'direct' &&
        c.members?.some((m) => m.id === otherUser.id)
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    );
    if (existing) {
      setActiveChatId(existing.id);
      return;
    }

<<<<<<< HEAD
    // Check DB in case the chat was previously hidden
    const { data: dbExisting } = await supabase
      .from('chats')
      .select('id')
      .eq('direct_key', directKey)
      .maybeSingle();

    if (dbExisting?.id) {
      await supabase
        .from('chat_members')
        .update({ hidden_at: null })
        .eq('chat_id', dbExisting.id)
        .eq('user_id', currentUser.id);
      await loadChats();
      setActiveChatId(dbExisting.id);
      return;
    }

    const { data: newChat, error } = await supabase
      .from('chats')
      .insert({
        type: 'direct',
        direct_key: directKey,
        created_by: currentUser.id,
      })
      .select()
      .single();

    if (error || !newChat) {
      await loadChats();
      return;
    }
=======
    const { data: newChat, error } = await supabase
      .from('chats')
      .insert({ type: 'direct', created_by: currentUser.id })
      .select()
      .single();

    if (error || !newChat) return;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59

    await supabase.from('chat_members').insert([
      { chat_id: newChat.id, user_id: currentUser.id, role: 'admin' },
      { chat_id: newChat.id, user_id: otherUser.id, role: 'member' },
    ]);

<<<<<<< HEAD
    await loadChats();
=======
    await loadChatsAndUsers();
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    setActiveChatId(newChat.id);
  };

  const handleCreateGroup = async (
    name: string,
    description: string,
    memberIds: string[]
  ) => {
    if (!currentUser || !isSupabaseConfigured) return;

    const { data: newChat, error } = await supabase
      .from('chats')
      .insert({
        type: 'group',
        name,
        description: description || null,
        created_by: currentUser.id,
      })
      .select()
      .single();

    if (error || !newChat) return;

    const members = [
      { chat_id: newChat.id, user_id: currentUser.id, role: 'admin' },
      ...memberIds.map((id) => ({
        chat_id: newChat.id,
        user_id: id,
        role: 'member',
      })),
    ];

    await supabase.from('chat_members').insert(members);
    await supabase.from('messages').insert({
      chat_id: newChat.id,
      sender_id: currentUser.id,
      content: `${currentUser.display_name} created group "${name}"`,
      message_type: 'system',
    });

<<<<<<< HEAD
    await loadChats();
=======
    await loadChatsAndUsers();
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    setActiveChatId(newChat.id);
  };

  const handleSendMessage = async (
    content: string,
    mediaUrl?: string,
<<<<<<< HEAD
    type: Exclude<MessageType, 'system'> = 'text',
    opts?: { replyToId?: string; threadParentId?: string; retryTempId?: string }
  ) => {
    if (!currentUser || !activeChatId || !isSupabaseConfigured) return;

    const targetChatId = activeChatId;
    const tempId = opts?.retryTempId || `temp-${crypto.randomUUID()}`;
    const optimisticMsg: Message = {
      id: tempId,
      chat_id: targetChatId,
      sender_id: currentUser.id,
      content,
      message_type: type,
      media_url: mediaUrl || null,
      reply_to_id: opts?.replyToId || null,
      thread_parent_id: opts?.threadParentId || null,
      created_at: new Date().toISOString(),
      sender: currentUser,
      reactions: [],
      local_status: 'sending',
    };

    if (!opts?.threadParentId) {
      setMessages((prev) =>
        opts?.retryTempId
          ? prev.map((m) => (m.id === tempId ? optimisticMsg : m))
          : [...prev, optimisticMsg]
      );
    }

    try {
      const e2eeCtx = settings.e2ee_enabled
        ? getE2eeContext(targetChatId, currentUser, chats)
        : undefined;

      const payloadContent =
        type === 'text' && settings.e2ee_enabled && e2eeCtx?.peerPublicKey
          ? await encryptMessage(targetChatId, content, e2eeCtx)
          : content;

      const { data: inserted, error } = await supabase
        .from('messages')
        .insert({
          chat_id: targetChatId,
          sender_id: currentUser.id,
          content: payloadContent,
          media_url: mediaUrl || null,
          message_type: type,
          reply_to_id: opts?.replyToId || null,
          thread_parent_id: opts?.threadParentId || null,
        })
        .select()
        .single();

      if (error) throw error;

      if (inserted && !opts?.threadParentId) {
        const confirmed: Message = {
          ...(inserted as Message),
          content,
          sender: currentUser,
          reactions: [],
        };
        setMessages((prev) => {
          const withoutTemp = prev.filter((m) => m.id !== tempId);
          return withoutTemp.some((m) => m.id === confirmed.id)
            ? withoutTemp
            : [...withoutTemp, confirmed];
        });
      }

      await supabase
        .from('chats')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', targetChatId);
    } catch (err) {
      if (!opts?.threadParentId) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === tempId ? { ...m, local_status: 'failed' } : m
          )
        );
      }
      throw err;
    }
  };

  const handleEditMessage = async (messageId: string, newContent: string) => {
    if (!currentUser || !activeChatId || !isSupabaseConfigured) return;
    const e2eeCtx = settings.e2ee_enabled
      ? getE2eeContext(activeChatId, currentUser, chats)
      : undefined;
    const encrypted =
      settings.e2ee_enabled && e2eeCtx?.peerPublicKey
        ? await encryptMessage(activeChatId, newContent, e2eeCtx)
        : newContent;

    const editedAt = new Date().toISOString();
    const { error } = await supabase
      .from('messages')
      .update({ content: encrypted, edited_at: editedAt })
      .eq('id', messageId)
      .eq('sender_id', currentUser.id);

    if (!error) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? { ...m, content: newContent, edited_at: editedAt }
            : m
        )
      );
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!currentUser || !isSupabaseConfigured) return;
    const deletedAt = new Date().toISOString();
    const { error } = await supabase
      .from('messages')
      .update({ deleted_at: deletedAt, content: '', media_url: null })
      .eq('id', messageId)
      .eq('sender_id', currentUser.id);

    if (!error) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? { ...m, deleted_at: deletedAt, content: '', media_url: null }
            : m
        )
      );
    }
  };

  const handleToggleReaction = async (messageId: string, emoji: string) => {
    if (!currentUser || !isSupabaseConfigured) return;
    const targetMsg = messages.find((m) => m.id === messageId);
    const alreadyReacted = targetMsg?.reactions?.some(
      (r) => r.user_id === currentUser.id && r.emoji === emoji
    );

    if (alreadyReacted) {
      await supabase
        .from('message_reactions')
        .delete()
        .eq('message_id', messageId)
        .eq('user_id', currentUser.id)
        .eq('emoji', emoji);
    } else {
      await supabase.from('message_reactions').insert({
        message_id: messageId,
        user_id: currentUser.id,
        emoji,
      });
    }
  };

  const handlePinMessage = async (chatId: string, messageId: string | null) => {
    if (!isSupabaseConfigured) return;
    await supabase
      .from('chats')
      .update({ pinned_message_id: messageId })
      .eq('id', chatId);
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId ? { ...c, pinned_message_id: messageId } : c
      )
    );
  };

  const handleLeaveOrHideChat = async (chatId: string) => {
    if (!currentUser || !isSupabaseConfigured) return;
    const target = chats.find((c) => c.id === chatId);
    if (!target) return;

    if (target.type === 'direct') {
      await supabase
        .from('chat_members')
        .update({ hidden_at: new Date().toISOString() })
        .eq('chat_id', chatId)
        .eq('user_id', currentUser.id);
    } else {
      await supabase.from('messages').insert({
        chat_id: chatId,
        sender_id: currentUser.id,
        content: `${currentUser.display_name} left the group`,
        message_type: 'system',
      });
      await supabase
        .from('chat_members')
        .delete()
        .eq('chat_id', chatId)
        .eq('user_id', currentUser.id);
    }

    setActiveChatId(null);
    await loadChats();
  };

  const handleDeleteGroupForAll = async (chatId: string) => {
    if (!isSupabaseConfigured) return;
    await supabase.from('chats').delete().eq('id', chatId);
    setActiveChatId(null);
    await loadChats();
  };

  const handleUpdateSettings = async (partial: Partial<UserSettings>) => {
    const next = { ...settings, ...partial };
    setSettings(next);
    if (currentUser && isSupabaseConfigured) {
      await supabase
        .from('profiles')
        .update({ user_settings: next })
        .eq('id', currentUser.id);
    }
=======
    type: 'text' | 'image' | 'file' = 'text'
  ) => {
    if (!currentUser || !activeChatId || !isSupabaseConfigured) return;
    const payloadContent =
      type === 'text' && e2eeEnabled
        ? await encryptMessage(activeChatId, content)
        : content;
    await supabase.from('messages').insert({
      chat_id: activeChatId,
      sender_id: currentUser.id,
      content: payloadContent,
      media_url: mediaUrl || null,
      message_type: type,
    });
    await supabase
      .from('chats')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', activeChatId);
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  };

  const handleSignOut = async () => {
    if (currentUser && isSupabaseConfigured) {
      await supabase
        .from('profiles')
        .update({ is_online: false, last_seen: new Date().toISOString() })
        .eq('id', currentUser.id);
      await supabase.auth.signOut();
    }
<<<<<<< HEAD
    if (typeof window !== 'undefined' && currentUser) {
      const remaining = loadSavedAccountsFromStorage().filter(
        (p) => p.id !== currentUser.id
      );
      localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(remaining));
      localStorage.removeItem(ACTIVE_PROFILE_KEY);
      setSavedAccounts(remaining);
    }
    clearSupabaseSessionBridge();
    if (auth) await firebaseSignOut(auth);
    setCurrentUser(null);
    setChats([]);
    setMessages([]);
    setActiveChatId(null);
  };

  const handleSwitchAccount = (profile: Profile) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(ACTIVE_PROFILE_KEY, JSON.stringify(profile));
    }
    setCurrentUser(profile);
    setSettings(normalizeSettings(profile.user_settings));
    setActiveChatId(null);
    setMessages([]);
    setThreadMessages({});
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[var(--bg-app)] flex items-center justify-center text-[var(--text-primary)]">
=======
    if (auth) await firebaseSignOut(auth);
    setCurrentUser(null);
    setChats([]);
    setActiveChatId(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

<<<<<<< HEAD
  if (!currentUser || addingAccount) {
    return (
      <AuthScreen
        onAuthenticated={(p) => {
          setCurrentUser(p);
          setSavedAccounts(saveAccountToStorage(p));
          setSettings(normalizeSettings(p.user_settings));
          setAddingAccount(false);
        }}
        onCancel={addingAccount ? () => setAddingAccount(false) : undefined}
      />
    );
=======
  if (!currentUser) {
    return <AuthScreen onAuthenticated={(p) => setCurrentUser(p)} />;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  }

  const activeChat = chats.find((c) => c.id === activeChatId) || null;
  const activeChatTitle = activeChat
    ? activeChat.type === 'group'
      ? activeChat.name || 'Group'
      : activeChat.members?.find((m) => m.id !== currentUser.id)?.display_name ||
        'Direct Chat'
    : '';

  return (
<<<<<<< HEAD
    <main className="fixed inset-0 h-[100dvh] w-screen overflow-hidden bg-[var(--bg-app)] flex text-[var(--text-primary)]">
      {showSettings ? (
        <div className="flex-1 flex h-full">
          <div className="hidden md:flex w-[68px] bg-[var(--bg-rail)] border-r border-[var(--border-subtle)] flex-col justify-between items-center py-3 shrink-0">
=======
    <main className="fixed inset-0 h-[100dvh] w-screen overflow-hidden bg-slate-950 flex text-slate-100">
      {showSettings ? (
        <div className="flex-1 flex h-full">
          <div className="hidden md:flex w-[68px] bg-[#16181F] border-r border-[#232631] flex-col justify-between items-center py-3 shrink-0">
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
            <div className="flex flex-col items-center gap-2.5 w-full px-2">
              <img
                src="/logo-dark.svg"
                alt="Dingdong"
                className="w-8 h-8 mb-1 opacity-90"
              />
              <button
                onClick={() => setShowSettings(false)}
                title="Chats"
<<<<<<< HEAD
                className="w-10 h-10 flex items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition cursor-pointer"
              >
                <MessageSquareText className="w-5 h-5" />
=======
                className="w-10 h-10 flex items-center justify-center rounded-full text-[#8E95A5] hover:bg-[#232631] hover:text-white transition cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              </button>
              <button
                onClick={() => setShowSettings(false)}
                title="Calls"
<<<<<<< HEAD
                className="w-10 h-10 flex items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition cursor-pointer"
=======
                className="w-10 h-10 flex items-center justify-center rounded-full text-[#8E95A5] hover:bg-[#232631] hover:text-white transition cursor-pointer"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              >
                <Phone className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowSettings(false)}
                title="Groups"
<<<<<<< HEAD
                className="w-10 h-10 flex items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition cursor-pointer"
=======
                className="w-10 h-10 flex items-center justify-center rounded-full text-[#8E95A5] hover:bg-[#232631] hover:text-white transition cursor-pointer"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              >
                <Users className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowSettings(false)}
                title="People"
<<<<<<< HEAD
                className="w-10 h-10 flex items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition cursor-pointer"
              >
                <Contact className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col items-center gap-2 border-t border-[var(--border-subtle)] pt-3 w-full px-2">
=======
                className="w-10 h-10 flex items-center justify-center rounded-full text-[#8E95A5] hover:bg-[#232631] hover:text-white transition cursor-pointer"
              >
                <UserSearch className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col items-center gap-2 border-t border-[#232631] pt-3 w-full px-2">
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              <button
                onClick={() => setShowSettings(true)}
                title="Profile & Settings"
                className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center text-xs font-bold overflow-hidden cursor-pointer"
              >
                {currentUser.avatar_url ? (
                  <img
                    src={currentUser.avatar_url}
                    alt={currentUser.display_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
<<<<<<< HEAD
                  currentUser.display_name.slice(0, 1).toUpperCase()
=======
                  <User className="w-4 h-4" />
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                )}
              </button>
            </div>
          </div>
          <SettingsView
            currentUser={currentUser}
<<<<<<< HEAD
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
=======
            e2eeEnabled={e2eeEnabled}
            onToggleE2ee={setE2eeEnabled}
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
            onProfileUpdated={(updated) => setCurrentUser(updated)}
            onSignOut={handleSignOut}
            onBack={() => setShowSettings(false)}
          />
        </div>
      ) : (
        <>
          <div
            className={`${
              activeChat ? 'hidden md:flex' : 'flex'
            } w-full md:w-auto h-full`}
          >
            <Sidebar
              currentUser={currentUser}
<<<<<<< HEAD
              savedAccounts={savedAccounts}
              chats={chats}
              allUsers={allUsers}
              onlineUserIds={onlineUserIds}
              activeChatId={activeChatId}
              onSelectChat={(id) => {
                setShowSettings(false);
                if (id !== activeChatId) {
                  setMessages([]);
                  setThreadMessages({});
                  setHasMoreMessages(false);
                }
=======
              chats={chats}
              allUsers={allUsers}
              activeChatId={activeChatId}
              onSelectChat={(id) => {
                setShowSettings(false);
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                setActiveChatId(id);
              }}
              onStartDirectChat={(user) => {
                setShowSettings(false);
                handleStartDirectChat(user);
              }}
              onStartCallFromList={(chat, callType) => {
                const name =
                  chat.type === 'group'
                    ? chat.name || 'Group'
                    : chat.members?.find((m) => m.id !== currentUser.id)
                        ?.display_name || 'Direct Chat';
                setActiveCall({
                  chatId: chat.id,
                  callType,
                  isIncoming: false,
                  remoteName: name,
                });
              }}
              onOpenCreateGroup={() => setShowCreateGroup(true)}
              onOpenSettings={() => setShowSettings(true)}
<<<<<<< HEAD
              onSwitchAccount={handleSwitchAccount}
              onAddAccount={() => setAddingAccount(true)}
              onSignOut={handleSignOut}
              onSearchUsers={(q) => searchUsers(q)}
              onNavChange={(tab) => {
                setActiveNav(tab);
                if (
                  tab === 'servers' ||
                  tab === 'explore' ||
                  tab === 'shop' ||
                  tab === 'business'
                ) {
                  setActiveChatId(null);
                }
              }}
            />
          </div>

          {activeNav === 'servers' && !activeChat ? (
            <ServersWorkspace currentUserName={currentUser.display_name} />
          ) : activeNav === 'explore' && !activeChat ? (
            <ExploreWorkspace />
          ) : activeNav === 'shop' && !activeChat ? (
            <ShopWorkspace />
          ) : activeNav === 'business' && !activeChat ? (
            <BusinessWorkspace />
          ) : activeChat ? (
            <ChatWindow
              key={activeChat.id}
              currentUser={currentUser}
              chat={activeChat}
              messages={messages}
              threadMessages={threadMessages}
              hasMoreMessages={hasMoreMessages}
              loadingMore={loadingMore}
              onlineUserIds={onlineUserIds}
              enterToSend={settings.enter_to_send}
              readReceiptsEnabled={settings.read_receipts}
              onLoadOlderMessages={handleLoadOlderMessages}
              onSendMessage={handleSendMessage}
              onEditMessage={handleEditMessage}
              onDeleteMessage={handleDeleteMessage}
              onToggleReaction={handleToggleReaction}
              onPinMessage={handlePinMessage}
=======
              onSignOut={handleSignOut}
            />
          </div>

          {activeChat ? (
            <ChatWindow
              currentUser={currentUser}
              chat={activeChat}
              messages={messages}
              onSendMessage={handleSendMessage}
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              onStartCall={(callType) =>
                setActiveCall({
                  chatId: activeChat.id,
                  callType,
                  isIncoming: false,
                  remoteName: activeChatTitle,
                })
              }
              onOpenInvite={() => setShowInvite(true)}
<<<<<<< HEAD
              onLeaveOrHideChat={handleLeaveOrHideChat}
              onDeleteGroupForAll={handleDeleteGroupForAll}
=======
              onDeleteChat={async (chatId) => {
                if (!isSupabaseConfigured) return;
                await supabase.from('chats').delete().eq('id', chatId);
                setActiveChatId(null);
                await loadChatsAndUsers();
              }}
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              onRemoveMember={async (chatId, userId) => {
                if (!isSupabaseConfigured) return;
                await supabase
                  .from('chat_members')
                  .delete()
                  .eq('chat_id', chatId)
                  .eq('user_id', userId);
<<<<<<< HEAD
                await loadChats();
              }}
              onBack={() => {
                setActiveChatId(null);
                setMessages([]);
                setThreadMessages({});
                setHasMoreMessages(false);
              }}
            />
          ) : (
            <div className="hidden md:flex flex-1 flex-col items-center justify-between bg-[var(--bg-app)] text-center p-8">
=======
                await loadChatsAndUsers();
              }}
              onBack={() => setActiveChatId(null)}
            />
          ) : (
            <div className="hidden md:flex flex-1 flex-col items-center justify-between bg-[#0B0D12] text-center p-8">
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              <div />
              <div className="max-w-md w-full flex flex-col items-center">
                <img
                  src="/logo-dark.svg"
                  alt="Dingdong"
                  className="w-20 h-20 mb-4 opacity-90"
                />
<<<<<<< HEAD
                <h2 className="text-2xl font-semibold">
                  Welcome to Dingdong
                </h2>
                <p className="text-[var(--text-muted)] text-xs mt-1.5 mb-6">
                  End-to-end encrypted 1:1 messaging, groups &amp; HD calls.
=======
                <h2 className="text-2xl font-semibold text-white">
                  Welcome to Dingdong
                </h2>
                <p className="text-zinc-400 text-xs mt-1.5 mb-6">
                  End-to-end encrypted messaging, groups &amp; HD calls.
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                </p>
                <div className="grid grid-cols-2 gap-3 w-full text-left">
                  <button
                    onClick={() => setShowCreateGroup(true)}
<<<<<<< HEAD
                    className="p-3.5 rounded-2xl bg-[var(--bg-panel)] border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] transition cursor-pointer"
                  >
                    <p className="text-sm font-medium">Create Group</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
=======
                    className="p-3.5 rounded-2xl bg-[#16181F] border border-[#232631] hover:bg-[#1E212B] transition cursor-pointer"
                  >
                    <p className="text-sm font-medium text-white">Create Group</p>
                    <p className="text-xs text-zinc-500 mt-0.5">
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                      Start a room &amp; invite people
                    </p>
                  </button>
                  <button
                    onClick={() => setShowSettings(true)}
<<<<<<< HEAD
                    className="p-3.5 rounded-2xl bg-[var(--bg-panel)] border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] transition cursor-pointer"
                  >
                    <p className="text-sm font-medium">Settings</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
=======
                    className="p-3.5 rounded-2xl bg-[#16181F] border border-[#232631] hover:bg-[#1E212B] transition cursor-pointer"
                  >
                    <p className="text-sm font-medium text-white">Settings</p>
                    <p className="text-xs text-zinc-500 mt-0.5">
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                      Profile, privacy &amp; E2EE
                    </p>
                  </button>
                </div>
              </div>
<<<<<<< HEAD
              <p className="text-xs text-[var(--text-muted)]">
                Your 1:1 messages are{' '}
                <span className="text-[#00A884] font-medium">
                  end-to-end encrypted (ECDH P-256)
=======
              <p className="text-xs text-zinc-500">
                Your personal messages are{' '}
                <span className="text-white font-medium">
                  end-to-end encrypted
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                </span>
              </p>
            </div>
          )}
        </>
      )}

      {showCreateGroup && (
        <CreateGroupModal
          currentUser={currentUser}
          allUsers={allUsers}
          onClose={() => setShowCreateGroup(false)}
          onCreateGroup={handleCreateGroup}
        />
      )}

      {showInvite && activeChat && (
        <InviteModal
          currentUser={currentUser}
          chat={activeChat}
          allUsers={allUsers}
          onClose={() => setShowInvite(false)}
<<<<<<< HEAD
          onMemberAdded={loadChats}
=======
          onMemberAdded={loadChatsAndUsers}
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
        />
      )}

      {activeCall && (
        <CallModal
          currentUser={currentUser}
          chatId={activeCall.chatId}
          callType={activeCall.callType}
          isIncoming={activeCall.isIncoming}
          incomingOffer={activeCall.incomingOffer}
          remoteName={activeCall.remoteName}
<<<<<<< HEAD
          onSendSignal={handleSendCallSignal}
          registerSignalHandler={registerSignalHandler}
          onCallEnded={async (reason) => {
            if (!activeCall.isIncoming && isSupabaseConfigured && currentUser) {
              const label =
                reason === 'missed'
                  ? `Missed ${activeCall.callType} call`
                  : reason === 'declined'
                  ? `Declined ${activeCall.callType} call`
                  : `${
                      activeCall.callType === 'video' ? 'Video' : 'Audio'
                    } call ended`;
              await supabase.from('messages').insert({
                chat_id: activeCall.chatId,
                sender_id: currentUser.id,
                content: label,
                message_type: 'system',
              });
            }
          }}
=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          onClose={() => setActiveCall(null)}
        />
      )}
    </main>
  );
}
