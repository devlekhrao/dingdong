<<<<<<< HEAD
-- Dingdong Supabase Schema (100% Free Tier Compatible, Hardened RLS)
-- Run this in your Supabase Dashboard -> SQL Editor

-- 1. Profiles table (supports Supabase Auth UUIDs and Firebase Phone UIDs via JWT bridge)
=======
-- Dingdong Supabase Schema (100% Free Tier Compatible)
-- Run this in your Supabase Dashboard -> SQL Editor

-- 1. Profiles table (supports both Google OAuth UUIDs and Firebase Phone UIDs)
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT 'Dingdong User',
  email TEXT,
  phone TEXT,
  avatar_url TEXT,
  status_text TEXT NOT NULL DEFAULT 'Hey there! I am using Dingdong.',
<<<<<<< HEAD
  public_key TEXT,
  user_settings JSONB NOT NULL DEFAULT '{
    "show_online": true,
    "read_receipts": true,
    "enter_to_send": true,
    "sound_enabled": true,
    "desktop_alerts": true,
    "theme": "dark",
    "e2ee_enabled": true
  }'::jsonb,
=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  is_online BOOLEAN NOT NULL DEFAULT false,
  last_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Chats table (1:1 direct & group chats)
CREATE TABLE IF NOT EXISTS public.chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('direct', 'group')),
<<<<<<< HEAD
  direct_key TEXT UNIQUE,
  name TEXT,
  avatar_url TEXT,
  description TEXT,
  pinned_message_id UUID,
=======
  name TEXT,
  avatar_url TEXT,
  description TEXT,
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  created_by TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Chat Members table
CREATE TABLE IF NOT EXISTS public.chat_members (
  chat_id UUID NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
<<<<<<< HEAD
  last_read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  hidden_at TIMESTAMPTZ,
=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (chat_id, user_id)
);

-- 4. Messages table
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
<<<<<<< HEAD
  message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'video', 'audio', 'file', 'system')),
  media_url TEXT,
  reply_to_id UUID REFERENCES public.messages(id) ON DELETE SET NULL,
  thread_parent_id UUID REFERENCES public.messages(id) ON DELETE CASCADE,
  edited_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add FK for pinned_message_id after messages table exists
ALTER TABLE public.chats
  DROP CONSTRAINT IF EXISTS fk_chats_pinned_message;
ALTER TABLE public.chats
  ADD CONSTRAINT fk_chats_pinned_message
  FOREIGN KEY (pinned_message_id) REFERENCES public.messages(id) ON DELETE SET NULL;

-- 5. Message Reactions table
CREATE TABLE IF NOT EXISTS public.message_reactions (
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  emoji TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (message_id, user_id, emoji)
);

-- 6. Group Invites table (shareable invite links with optional expiry)
=======
  message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'file', 'system')),
  media_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Group Invites table (shareable invite links)
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
CREATE TABLE IF NOT EXISTS public.group_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  created_by TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
<<<<<<< HEAD
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days'),
=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast queries
<<<<<<< HEAD
CREATE INDEX IF NOT EXISTS idx_messages_chat_created ON public.messages(chat_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_thread_parent ON public.messages(thread_parent_id) WHERE thread_parent_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_chat_members_user ON public.chat_members(user_id);
CREATE INDEX IF NOT EXISTS idx_group_invites_token ON public.group_invites(token);
CREATE INDEX IF NOT EXISTS idx_profiles_phone ON public.profiles(phone);

-- Enable Realtime on tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.message_reactions;
=======
CREATE INDEX IF NOT EXISTS idx_messages_chat_created ON public.messages(chat_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_chat_members_user ON public.chat_members(user_id);
CREATE INDEX IF NOT EXISTS idx_group_invites_token ON public.group_invites(token);

-- Enable Realtime on tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
ALTER PUBLICATION supabase_realtime ADD TABLE public.chats;
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_members;
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;

-- Storage bucket for avatars & media attachments
INSERT INTO storage.buckets (id, name, public)
VALUES ('dingdong-media', 'dingdong-media', true)
ON CONFLICT (id) DO NOTHING;

<<<<<<< HEAD
-- Helper functions for RLS (SECURITY DEFINER avoids infinite recursion on chat_members)
CREATE OR REPLACE FUNCTION public.is_chat_member(cid UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.chat_members
    WHERE chat_id = cid AND user_id = (auth.uid())::text
  );
$$;

CREATE OR REPLACE FUNCTION public.is_chat_admin(cid UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.chat_members
    WHERE chat_id = cid AND user_id = (auth.uid())::text AND role = 'admin'
  );
$$;

-- Helper RPC to safely join a group using an invite token (bypasses chat_members insert restriction)
CREATE OR REPLACE FUNCTION public.join_group_by_invite(invite_token TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  target_chat_id UUID;
  uid TEXT;
BEGIN
  uid := (auth.uid())::text;
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT chat_id INTO target_chat_id
  FROM public.group_invites
  WHERE token = invite_token
    AND (expires_at IS NULL OR expires_at > NOW())
  LIMIT 1;

  IF target_chat_id IS NULL THEN
    RAISE EXCEPTION 'Invite link is invalid or expired';
  END IF;

  INSERT INTO public.chat_members (chat_id, user_id, role)
  VALUES (target_chat_id, uid, 'member')
  ON CONFLICT (chat_id, user_id) DO UPDATE SET hidden_at = NULL;

  RETURN target_chat_id;
END;
$$;

-- Storage policies (authenticated uploads/deletes, public media reads)
DROP POLICY IF EXISTS "Public read dingdong-media" ON storage.objects;
DROP POLICY IF EXISTS "Allow uploads to dingdong-media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload dingdong-media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete own dingdong-media" ON storage.objects;

=======
-- Storage policies (allow public read & authenticated/anon upload for hybrid auth)
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
CREATE POLICY "Public read dingdong-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'dingdong-media');

<<<<<<< HEAD
CREATE POLICY "Authenticated upload dingdong-media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'dingdong-media');

CREATE POLICY "Authenticated delete own dingdong-media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'dingdong-media' AND owner_id = (auth.uid())::text);

-- Enable RLS
=======
CREATE POLICY "Allow uploads to dingdong-media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'dingdong-media');

-- Enable RLS (with hybrid-auth compatible policies; tighten with custom JWTs for production)
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
<<<<<<< HEAD
ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_invites ENABLE ROW LEVEL SECURITY;

-- Profiles: authenticated users can discover profiles and only edit their own
CREATE POLICY "Profiles readable by authenticated" ON public.profiles
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Profiles insert own" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (id = (auth.uid())::text);
CREATE POLICY "Profiles update own" ON public.profiles
  FOR UPDATE TO authenticated USING (id = (auth.uid())::text) WITH CHECK (id = (auth.uid())::text);

-- Chats: only members (or creator during initial creation) can view/update/delete
CREATE POLICY "Chats select for members or creator" ON public.chats
  FOR SELECT TO authenticated USING (public.is_chat_member(id) OR created_by = (auth.uid())::text);
CREATE POLICY "Chats insert own" ON public.chats
  FOR INSERT TO authenticated WITH CHECK (created_by = (auth.uid())::text);
CREATE POLICY "Chats update for members" ON public.chats
  FOR UPDATE TO authenticated USING (public.is_chat_member(id)) WITH CHECK (public.is_chat_member(id));
CREATE POLICY "Chats delete for admins" ON public.chats
  FOR DELETE TO authenticated USING (public.is_chat_admin(id) OR created_by = (auth.uid())::text);

-- Chat Members: members can see co-members; creators/admins can add; users can update own read/hidden state or leave; admins can remove
CREATE POLICY "Members select for chat members" ON public.chat_members
  FOR SELECT TO authenticated USING (public.is_chat_member(chat_id));
CREATE POLICY "Members insert by creator or admin" ON public.chat_members
  FOR INSERT TO authenticated WITH CHECK (
    public.is_chat_admin(chat_id)
    OR EXISTS (SELECT 1 FROM public.chats WHERE id = chat_id AND created_by = (auth.uid())::text)
  );
CREATE POLICY "Members update own state" ON public.chat_members
  FOR UPDATE TO authenticated USING (user_id = (auth.uid())::text) WITH CHECK (user_id = (auth.uid())::text);
CREATE POLICY "Members delete self or by admin" ON public.chat_members
  FOR DELETE TO authenticated USING (user_id = (auth.uid())::text OR public.is_chat_admin(chat_id));

-- Messages: only members can read/send; only sender can edit/soft-delete
CREATE POLICY "Messages select for chat members" ON public.messages
  FOR SELECT TO authenticated USING (public.is_chat_member(chat_id));
CREATE POLICY "Messages insert for chat members" ON public.messages
  FOR INSERT TO authenticated WITH CHECK (
    sender_id = (auth.uid())::text AND public.is_chat_member(chat_id)
  );
CREATE POLICY "Messages update own" ON public.messages
  FOR UPDATE TO authenticated USING (
    sender_id = (auth.uid())::text AND public.is_chat_member(chat_id)
  ) WITH CHECK (sender_id = (auth.uid())::text);

-- Reactions: members can view and manage their own reactions
CREATE POLICY "Reactions select for chat members" ON public.message_reactions
  FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.messages m
      WHERE m.id = message_id AND public.is_chat_member(m.chat_id)
    )
  );
CREATE POLICY "Reactions insert own" ON public.message_reactions
  FOR INSERT TO authenticated WITH CHECK (
    user_id = (auth.uid())::text AND EXISTS (
      SELECT 1 FROM public.messages m
      WHERE m.id = message_id AND public.is_chat_member(m.chat_id)
    )
  );
CREATE POLICY "Reactions delete own" ON public.message_reactions
  FOR DELETE TO authenticated USING (user_id = (auth.uid())::text);

-- Group Invites: members can read/create invites for their group; admins/creators can delete
CREATE POLICY "Invites select for members" ON public.group_invites
  FOR SELECT TO authenticated USING (public.is_chat_member(chat_id));
CREATE POLICY "Invites insert for members" ON public.group_invites
  FOR INSERT TO authenticated WITH CHECK (
    created_by = (auth.uid())::text AND public.is_chat_member(chat_id)
  );
CREATE POLICY "Invites delete for creator or admin" ON public.group_invites
  FOR DELETE TO authenticated USING (
    created_by = (auth.uid())::text OR public.is_chat_admin(chat_id)
  );

-- Restrict grants to authenticated users (anon cannot read/write chat tables directly)
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON FUNCTION public.join_group_by_invite(TEXT) TO authenticated;
=======
ALTER TABLE public.group_invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all on profiles" ON public.profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on chats" ON public.chats FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on chat_members" ON public.chat_members FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on messages" ON public.messages FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on group_invites" ON public.group_invites FOR ALL USING (true) WITH CHECK (true);

-- Grant table permissions to anon and authenticated roles
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
