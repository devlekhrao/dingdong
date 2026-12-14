export type AuthProviderType = 'google' | 'phone';

<<<<<<< HEAD
export interface UserSettings {
  show_online: boolean;
  read_receipts: boolean;
  enter_to_send: boolean;
  sound_enabled: boolean;
  desktop_alerts: boolean;
  theme: 'dark' | 'light';
  e2ee_enabled: boolean;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  show_online: true,
  read_receipts: true,
  enter_to_send: true,
  sound_enabled: true,
  desktop_alerts: true,
  theme: 'dark',
  e2ee_enabled: true,
};

=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
export interface Profile {
  id: string;
  display_name: string;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  status_text: string;
<<<<<<< HEAD
  public_key?: string | null;
  user_settings?: Partial<UserSettings> | null;
=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  is_online: boolean;
  last_seen: string;
  created_at: string;
}

export type ChatType = 'direct' | 'group';

<<<<<<< HEAD
export interface ChatMemberWithProfile {
  chat_id: string;
  user_id: string;
  role: 'admin' | 'member';
  last_read_at: string;
  hidden_at: string | null;
  joined_at: string;
  profiles?: Profile;
}

export interface Chat {
  id: string;
  type: ChatType;
  direct_key?: string | null;
  name: string | null;
  avatar_url: string | null;
  description: string | null;
  pinned_message_id?: string | null;
=======
export interface Chat {
  id: string;
  type: ChatType;
  name: string | null;
  avatar_url: string | null;
  description: string | null;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  created_by: string;
  created_at: string;
  updated_at: string;
  // Hydrated client fields
  members?: Profile[];
<<<<<<< HEAD
  member_records?: ChatMemberWithProfile[];
  last_message?: Message | null;
  unread_count?: number;
=======
  last_message?: Message | null;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
}

export interface ChatMember {
  chat_id: string;
  user_id: string;
  role: 'admin' | 'member';
<<<<<<< HEAD
  last_read_at: string;
  hidden_at: string | null;
  joined_at: string;
}

export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'file' | 'system';

export interface MessageReaction {
  message_id: string;
  user_id: string;
  emoji: string;
  created_at?: string;
}
=======
  joined_at: string;
}

export type MessageType = 'text' | 'image' | 'file' | 'system';
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59

export interface Message {
  id: string;
  chat_id: string;
  sender_id: string;
  content: string;
  message_type: MessageType;
  media_url: string | null;
<<<<<<< HEAD
  reply_to_id?: string | null;
  thread_parent_id?: string | null;
  edited_at?: string | null;
  deleted_at?: string | null;
  created_at: string;
  // Hydrated client fields
  sender?: Profile;
  reply_to?: Message | null;
  reactions?: MessageReaction[];
  thread_count?: number;
  local_status?: 'sending' | 'failed';
=======
  created_at: string;
  // Hydrated sender
  sender?: Profile;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
}

export interface GroupInvite {
  id: string;
  chat_id: string;
  token: string;
  created_by: string;
<<<<<<< HEAD
  expires_at?: string | null;
=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  created_at: string;
}

export type CallType = 'audio' | 'video';

export interface CallSignal {
<<<<<<< HEAD
  type: 'offer' | 'answer' | 'ice-candidate' | 'hangup' | 'reject' | 'busy';
=======
  type: 'offer' | 'answer' | 'ice-candidate' | 'hangup' | 'reject';
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  callId: string;
  chatId: string;
  callType: CallType;
  fromUserId: string;
  fromUserName: string;
<<<<<<< HEAD
  toUserId?: string;
=======
  toUserId?: string; // undefined for group broadcast
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
}
