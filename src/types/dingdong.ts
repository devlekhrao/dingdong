export type AuthProviderType = 'google' | 'phone';

export interface Profile {
  id: string;
  display_name: string;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  status_text: string;
  is_online: boolean;
  last_seen: string;
  created_at: string;
}

export type ChatType = 'direct' | 'group';

export interface Chat {
  id: string;
  type: ChatType;
  name: string | null;
  avatar_url: string | null;
  description: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  // Hydrated client fields
  members?: Profile[];
  last_message?: Message | null;
}

export interface ChatMember {
  chat_id: string;
  user_id: string;
  role: 'admin' | 'member';
  joined_at: string;
}

export type MessageType = 'text' | 'image' | 'file' | 'system';

export interface Message {
  id: string;
  chat_id: string;
  sender_id: string;
  content: string;
  message_type: MessageType;
  media_url: string | null;
  created_at: string;
  // Hydrated sender
  sender?: Profile;
}

export interface GroupInvite {
  id: string;
  chat_id: string;
  token: string;
  created_by: string;
  created_at: string;
}

export type CallType = 'audio' | 'video';

export interface CallSignal {
  type: 'offer' | 'answer' | 'ice-candidate' | 'hangup' | 'reject';
  callId: string;
  chatId: string;
  callType: CallType;
  fromUserId: string;
  fromUserName: string;
  toUserId?: string; // undefined for group broadcast
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
}
