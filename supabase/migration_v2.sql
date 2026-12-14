-- Incremental Migration v2 for existing Dingdong Supabase projects
-- Run this if you already executed the original schema.sql

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS public_key TEXT,
  ADD COLUMN IF NOT EXISTS user_settings JSONB NOT NULL DEFAULT '{
    "show_online": true,
    "read_receipts": true,
    "enter_to_send": true,
    "sound_enabled": true,
    "desktop_alerts": true,
    "theme": "dark",
    "e2ee_enabled": true
  }'::jsonb;

ALTER TABLE public.chats
  ADD COLUMN IF NOT EXISTS direct_key TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS pinned_message_id UUID;

ALTER TABLE public.chat_members
  ADD COLUMN IF NOT EXISTS last_read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS hidden_at TIMESTAMPTZ;

ALTER TABLE public.messages
  ADD COLUMN IF NOT EXISTS reply_to_id UUID REFERENCES public.messages(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS thread_parent_id UUID REFERENCES public.messages(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS edited_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

ALTER TABLE public.messages
  DROP CONSTRAINT IF EXISTS messages_message_type_check;
ALTER TABLE public.messages
  ADD CONSTRAINT messages_message_type_check
  CHECK (message_type IN ('text', 'image', 'video', 'audio', 'file', 'system'));

ALTER TABLE public.chats
  DROP CONSTRAINT IF EXISTS fk_chats_pinned_message;
ALTER TABLE public.chats
  ADD CONSTRAINT fk_chats_pinned_message
  FOREIGN KEY (pinned_message_id) REFERENCES public.messages(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS public.message_reactions (
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  emoji TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (message_id, user_id, emoji)
);

ALTER TABLE public.group_invites
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days');

CREATE INDEX IF NOT EXISTS idx_messages_chat_created ON public.messages(chat_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_thread_parent ON public.messages(thread_parent_id) WHERE thread_parent_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_profiles_phone ON public.profiles(phone);

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.message_reactions;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Drop old wide-open policies
DROP POLICY IF EXISTS "Allow all on profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow all on chats" ON public.chats;
DROP POLICY IF EXISTS "Allow all on chat_members" ON public.chat_members;
DROP POLICY IF EXISTS "Allow all on messages" ON public.messages;
DROP POLICY IF EXISTS "Allow all on group_invites" ON public.group_invites;

-- Re-create helper functions & hardened policies (same as schema.sql)
CREATE OR REPLACE FUNCTION public.is_chat_member(cid UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM public.chat_members WHERE chat_id = cid AND user_id = (auth.jwt() ->> 'sub'));
$$;

CREATE OR REPLACE FUNCTION public.is_chat_admin(cid UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM public.chat_members WHERE chat_id = cid AND user_id = (auth.jwt() ->> 'sub') AND role = 'admin');
$$;

CREATE OR REPLACE FUNCTION public.join_group_by_invite(invite_token TEXT)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  target_chat_id UUID;
  uid TEXT;
BEGIN
  uid := (auth.jwt() ->> 'sub');
  IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;

  SELECT chat_id INTO target_chat_id
  FROM public.group_invites
  WHERE token = invite_token AND (expires_at IS NULL OR expires_at > NOW())
  LIMIT 1;

  IF target_chat_id IS NULL THEN RAISE EXCEPTION 'Invite link is invalid or expired'; END IF;

  INSERT INTO public.chat_members (chat_id, user_id, role)
  VALUES (target_chat_id, uid, 'member')
  ON CONFLICT (chat_id, user_id) DO UPDATE SET hidden_at = NULL;

  RETURN target_chat_id;
END;
$$;

ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Profiles readable by authenticated" ON public.profiles;
CREATE POLICY "Profiles readable by authenticated" ON public.profiles FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Profiles insert own" ON public.profiles;
CREATE POLICY "Profiles insert own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = (auth.jwt() ->> 'sub'));
DROP POLICY IF EXISTS "Profiles update own" ON public.profiles;
CREATE POLICY "Profiles update own" ON public.profiles FOR UPDATE TO authenticated USING (id = (auth.jwt() ->> 'sub')) WITH CHECK (id = (auth.jwt() ->> 'sub'));

DROP POLICY IF EXISTS "Chats select for members or creator" ON public.chats;
CREATE POLICY "Chats select for members or creator" ON public.chats FOR SELECT TO authenticated USING (public.is_chat_member(id) OR created_by = (auth.jwt() ->> 'sub'));
DROP POLICY IF EXISTS "Chats insert own" ON public.chats;
CREATE POLICY "Chats insert own" ON public.chats FOR INSERT TO authenticated WITH CHECK (created_by = (auth.jwt() ->> 'sub'));
DROP POLICY IF EXISTS "Chats update for members" ON public.chats;
CREATE POLICY "Chats update for members" ON public.chats FOR UPDATE TO authenticated USING (public.is_chat_member(id)) WITH CHECK (public.is_chat_member(id));
DROP POLICY IF EXISTS "Chats delete for admins" ON public.chats;
CREATE POLICY "Chats delete for admins" ON public.chats FOR DELETE TO authenticated USING (public.is_chat_admin(id) OR created_by = (auth.jwt() ->> 'sub'));

DROP POLICY IF EXISTS "Members select for chat members" ON public.chat_members;
CREATE POLICY "Members select for chat members" ON public.chat_members FOR SELECT TO authenticated USING (public.is_chat_member(chat_id));
DROP POLICY IF EXISTS "Members insert by creator or admin" ON public.chat_members;
CREATE POLICY "Members insert by creator or admin" ON public.chat_members FOR INSERT TO authenticated WITH CHECK (
  public.is_chat_admin(chat_id) OR EXISTS (SELECT 1 FROM public.chats WHERE id = chat_id AND created_by = (auth.jwt() ->> 'sub'))
);
DROP POLICY IF EXISTS "Members update own state" ON public.chat_members;
CREATE POLICY "Members update own state" ON public.chat_members FOR UPDATE TO authenticated USING (user_id = (auth.jwt() ->> 'sub')) WITH CHECK (user_id = (auth.jwt() ->> 'sub'));
DROP POLICY IF EXISTS "Members delete self or by admin" ON public.chat_members;
CREATE POLICY "Members delete self or by admin" ON public.chat_members FOR DELETE TO authenticated USING (user_id = (auth.jwt() ->> 'sub') OR public.is_chat_admin(chat_id));

DROP POLICY IF EXISTS "Messages select for chat members" ON public.messages;
CREATE POLICY "Messages select for chat members" ON public.messages FOR SELECT TO authenticated USING (public.is_chat_member(chat_id));
DROP POLICY IF EXISTS "Messages insert for chat members" ON public.messages;
CREATE POLICY "Messages insert for chat members" ON public.messages FOR INSERT TO authenticated WITH CHECK (sender_id = (auth.jwt() ->> 'sub') AND public.is_chat_member(chat_id));
DROP POLICY IF EXISTS "Messages update own" ON public.messages;
CREATE POLICY "Messages update own" ON public.messages FOR UPDATE TO authenticated USING (sender_id = (auth.jwt() ->> 'sub') AND public.is_chat_member(chat_id)) WITH CHECK (sender_id = (auth.jwt() ->> 'sub'));

DROP POLICY IF EXISTS "Reactions select for chat members" ON public.message_reactions;
CREATE POLICY "Reactions select for chat members" ON public.message_reactions FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.messages m WHERE m.id = message_id AND public.is_chat_member(m.chat_id)));
DROP POLICY IF EXISTS "Reactions insert own" ON public.message_reactions;
CREATE POLICY "Reactions insert own" ON public.message_reactions FOR INSERT TO authenticated WITH CHECK (user_id = (auth.jwt() ->> 'sub') AND EXISTS (SELECT 1 FROM public.messages m WHERE m.id = message_id AND public.is_chat_member(m.chat_id)));
DROP POLICY IF EXISTS "Reactions delete own" ON public.message_reactions;
CREATE POLICY "Reactions delete own" ON public.message_reactions FOR DELETE TO authenticated USING (user_id = (auth.jwt() ->> 'sub'));

DROP POLICY IF EXISTS "Invites select for members" ON public.group_invites;
CREATE POLICY "Invites select for members" ON public.group_invites FOR SELECT TO authenticated USING (public.is_chat_member(chat_id));
DROP POLICY IF EXISTS "Invites insert for members" ON public.group_invites;
CREATE POLICY "Invites insert for members" ON public.group_invites FOR INSERT TO authenticated WITH CHECK (created_by = (auth.jwt() ->> 'sub') AND public.is_chat_member(chat_id));
DROP POLICY IF EXISTS "Invites delete for creator or admin" ON public.group_invites;
CREATE POLICY "Invites delete for creator or admin" ON public.group_invites FOR DELETE TO authenticated USING (created_by = (auth.jwt() ->> 'sub') OR public.is_chat_admin(chat_id));

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON FUNCTION public.join_group_by_invite(TEXT) TO authenticated;
