'use client';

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
import ChatWindow from '@/components/ChatWindow';
import CreateGroupModal from '@/components/CreateGroupModal';
import InviteModal from '@/components/InviteModal';
import CallModal from '@/components/CallModal';
import SettingsView from '@/components/SettingsView';
import { encryptMessage, decryptMessage } from '@/lib/e2ee';
import {
  requestNotificationPermission,
  showAppNotification,
} from '@/lib/notifications';
import {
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

  const [activeCall, setActiveCall] = useState<{
    chatId: string;
    callType: CallType;
    isIncoming: boolean;
    incomingOffer?: CallSignal;
    remoteName: string;
  } | null>(null);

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
          setAuthLoading(false);
          return;
        }
      }

      if (isFirebaseConfigured && auth) {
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
      authListener.subscription.unsubscribe();
    };
  }, [syncProfile]);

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
    if (chatIds.length === 0) {
      setChats([]);
      return;
    }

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
      const { data } = await supabase
        .from('messages')
        .select('*, sender:profiles(*)')
        .eq('chat_id', activeChatId)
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
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(msgChannel);
    };
  }, [activeChatId]);

  // Listen for incoming calls on all user chats
  useEffect(() => {
    if (!currentUser || chats.length === 0 || !isSupabaseConfigured) return;

    const channels = chats.map((chat) => {
      const ch = supabase.channel(`calls:${chat.id}`);
      ch.on('broadcast', { event: 'signal' }, ({ payload }) => {
        const sig = payload as CallSignal;
        if (sig.fromUserId === currentUser.id) return;
        if (sig.type === 'offer' && !activeCall) {
          showAppNotification(
            `Incoming ${sig.callType} call`,
            `${sig.fromUserName} is calling you on Dingdong`
          );
          setActiveCall({
            chatId: chat.id,
            callType: sig.callType,
            isIncoming: true,
            incomingOffer: sig,
            remoteName: sig.fromUserName,
          });
        }
      }).subscribe();
      return ch;
    });

    return () => {
      channels.forEach((ch) => supabase.removeChannel(ch));
    };
  }, [currentUser, chats, activeCall]);

  const handleStartDirectChat = async (otherUser: Profile) => {
    if (!currentUser || !isSupabaseConfigured) return;

    // Check if direct chat already exists
    const existing = chats.find(
      (c) =>
        c.type === 'direct' &&
        c.members?.some((m) => m.id === otherUser.id)
    );
    if (existing) {
      setActiveChatId(existing.id);
      return;
    }

    const { data: newChat, error } = await supabase
      .from('chats')
      .insert({ type: 'direct', created_by: currentUser.id })
      .select()
      .single();

    if (error || !newChat) return;

    await supabase.from('chat_members').insert([
      { chat_id: newChat.id, user_id: currentUser.id, role: 'admin' },
      { chat_id: newChat.id, user_id: otherUser.id, role: 'member' },
    ]);

    await loadChatsAndUsers();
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

    await loadChatsAndUsers();
    setActiveChatId(newChat.id);
  };

  const handleSendMessage = async (
    content: string,
    mediaUrl?: string,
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
  };

  const handleSignOut = async () => {
    if (currentUser && isSupabaseConfigured) {
      await supabase
        .from('profiles')
        .update({ is_online: false, last_seen: new Date().toISOString() })
        .eq('id', currentUser.id);
      await supabase.auth.signOut();
    }
    if (auth) await firebaseSignOut(auth);
    setCurrentUser(null);
    setChats([]);
    setActiveChatId(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!currentUser) {
    return <AuthScreen onAuthenticated={(p) => setCurrentUser(p)} />;
  }

  const activeChat = chats.find((c) => c.id === activeChatId) || null;
  const activeChatTitle = activeChat
    ? activeChat.type === 'group'
      ? activeChat.name || 'Group'
      : activeChat.members?.find((m) => m.id !== currentUser.id)?.display_name ||
        'Direct Chat'
    : '';

  return (
    <main className="fixed inset-0 h-[100dvh] w-screen overflow-hidden bg-slate-950 flex text-slate-100">
      {showSettings ? (
        <div className="flex-1 flex h-full">
          <div className="hidden md:flex w-[68px] bg-[#16181F] border-r border-[#232631] flex-col justify-between items-center py-3 shrink-0">
            <div className="flex flex-col items-center gap-2.5 w-full px-2">
              <img
                src="/logo-dark.svg"
                alt="Dingdong"
                className="w-8 h-8 mb-1 opacity-90"
              />
              <button
                onClick={() => setShowSettings(false)}
                title="Chats"
                className="w-10 h-10 flex items-center justify-center rounded-full text-[#8E95A5] hover:bg-[#232631] hover:text-white transition cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowSettings(false)}
                title="Calls"
                className="w-10 h-10 flex items-center justify-center rounded-full text-[#8E95A5] hover:bg-[#232631] hover:text-white transition cursor-pointer"
              >
                <Phone className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowSettings(false)}
                title="Groups"
                className="w-10 h-10 flex items-center justify-center rounded-full text-[#8E95A5] hover:bg-[#232631] hover:text-white transition cursor-pointer"
              >
                <Users className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowSettings(false)}
                title="People"
                className="w-10 h-10 flex items-center justify-center rounded-full text-[#8E95A5] hover:bg-[#232631] hover:text-white transition cursor-pointer"
              >
                <UserSearch className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col items-center gap-2 border-t border-[#232631] pt-3 w-full px-2">
              <button
                onClick={() => setShowSettings(true)}
                title="Profile & Settings"
                className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center text-xs font-bold overflow-hidden cursor-pointer"
              >
                <User className="w-4 h-4" />
              </button>
              <button
                onClick={handleSignOut}
                title="Sign Out"
                className="w-10 h-10 flex items-center justify-center rounded-full text-[#8E95A5] hover:bg-[#232631] hover:text-red-400 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
          <SettingsView
            currentUser={currentUser}
            e2eeEnabled={e2eeEnabled}
            onToggleE2ee={setE2eeEnabled}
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
              chats={chats}
              allUsers={allUsers}
              activeChatId={activeChatId}
              onSelectChat={(id) => {
                setShowSettings(false);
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
              onSignOut={handleSignOut}
            />
          </div>

          {activeChat ? (
            <ChatWindow
              currentUser={currentUser}
              chat={activeChat}
              messages={messages}
              onSendMessage={handleSendMessage}
              onStartCall={(callType) =>
                setActiveCall({
                  chatId: activeChat.id,
                  callType,
                  isIncoming: false,
                  remoteName: activeChatTitle,
                })
              }
              onOpenInvite={() => setShowInvite(true)}
              onDeleteChat={async (chatId) => {
                if (!isSupabaseConfigured) return;
                await supabase.from('chats').delete().eq('id', chatId);
                setActiveChatId(null);
                await loadChatsAndUsers();
              }}
              onRemoveMember={async (chatId, userId) => {
                if (!isSupabaseConfigured) return;
                await supabase
                  .from('chat_members')
                  .delete()
                  .eq('chat_id', chatId)
                  .eq('user_id', userId);
                await loadChatsAndUsers();
              }}
              onBack={() => setActiveChatId(null)}
            />
          ) : (
            <div className="hidden md:flex flex-1 flex-col items-center justify-between bg-[#0B0D12] text-center p-8">
              <div />
              <div className="max-w-md w-full flex flex-col items-center">
                <img
                  src="/logo-dark.svg"
                  alt="Dingdong"
                  className="w-20 h-20 mb-4 opacity-90"
                />
                <h2 className="text-2xl font-semibold text-white">
                  Welcome to Dingdong
                </h2>
                <p className="text-zinc-400 text-xs mt-1.5 mb-6">
                  End-to-end encrypted messaging, groups &amp; HD calls.
                </p>
                <div className="grid grid-cols-2 gap-3 w-full text-left">
                  <button
                    onClick={() => setShowCreateGroup(true)}
                    className="p-3.5 rounded-2xl bg-[#16181F] border border-[#232631] hover:bg-[#1E212B] transition cursor-pointer"
                  >
                    <p className="text-sm font-medium text-white">Create Group</p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Start a room &amp; invite people
                    </p>
                  </button>
                  <button
                    onClick={() => setShowSettings(true)}
                    className="p-3.5 rounded-2xl bg-[#16181F] border border-[#232631] hover:bg-[#1E212B] transition cursor-pointer"
                  >
                    <p className="text-sm font-medium text-white">Settings</p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Profile, privacy &amp; E2EE
                    </p>
                  </button>
                </div>
              </div>
              <p className="text-xs text-zinc-500">
                Your personal messages are{' '}
                <span className="text-white font-medium">
                  end-to-end encrypted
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
          onMemberAdded={loadChatsAndUsers}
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
          onClose={() => setActiveCall(null)}
        />
      )}
    </main>
  );
}
