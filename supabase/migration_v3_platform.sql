-- Phase 4: Dingdong Platform Tables (Servers, Explore/Worlds, Digital Shop, Business & Ads)
-- Uses (auth.jwt() ->> 'sub') for Firebase UID compatibility.

-- 1. Server Posts (Discord channels + Reddit threads)
CREATE TABLE IF NOT EXISTS public.server_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  server_name TEXT NOT NULL DEFAULT 'Design & Builders',
  channel TEXT NOT NULL DEFAULT 'threads',
  author_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT DEFAULT '',
  upvotes INTEGER NOT NULL DEFAULT 1,
  comments_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.server_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Server posts readable by authenticated" ON public.server_posts;
CREATE POLICY "Server posts readable by authenticated"
  ON public.server_posts FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Server posts insertable by owner" ON public.server_posts;
CREATE POLICY "Server posts insertable by owner"
  ON public.server_posts FOR INSERT TO authenticated
  WITH CHECK (author_id = (auth.jwt() ->> 'sub'));

DROP POLICY IF EXISTS "Server posts updatable by authenticated" ON public.server_posts;
CREATE POLICY "Server posts updatable by authenticated"
  ON public.server_posts FOR UPDATE TO authenticated USING (true);

-- 2. Explore / Worlds
CREATE TABLE IF NOT EXISTS public.worlds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Hangouts',
  description TEXT DEFAULT '',
  creator_id TEXT REFERENCES public.profiles(id) ON DELETE SET NULL,
  active_players INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.worlds ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Worlds readable by authenticated" ON public.worlds;
CREATE POLICY "Worlds readable by authenticated"
  ON public.worlds FOR SELECT TO authenticated USING (true);

-- 3. Digital Shop
CREATE TABLE IF NOT EXISTS public.shop_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  price_cents INTEGER NOT NULL DEFAULT 199,
  creator_id TEXT REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.shop_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES public.shop_items(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, item_id)
);

ALTER TABLE public.shop_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_purchases ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Shop items readable by authenticated" ON public.shop_items;
CREATE POLICY "Shop items readable by authenticated"
  ON public.shop_items FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Shop purchases readable by owner" ON public.shop_purchases;
CREATE POLICY "Shop purchases readable by owner"
  ON public.shop_purchases FOR SELECT TO authenticated
  USING (user_id = (auth.jwt() ->> 'sub'));

DROP POLICY IF EXISTS "Shop purchases insertable by owner" ON public.shop_purchases;
CREATE POLICY "Shop purchases insertable by owner"
  ON public.shop_purchases FOR INSERT TO authenticated
  WITH CHECK (user_id = (auth.jwt() ->> 'sub'));

-- 4. Business & Ads Campaigns
CREATE TABLE IF NOT EXISTS public.ad_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Active',
  impressions INTEGER NOT NULL DEFAULT 0,
  clicks INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.ad_campaigns ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Campaigns readable by owner" ON public.ad_campaigns;
CREATE POLICY "Campaigns readable by owner"
  ON public.ad_campaigns FOR SELECT TO authenticated
  USING (owner_id = (auth.jwt() ->> 'sub'));

DROP POLICY IF EXISTS "Campaigns insertable by owner" ON public.ad_campaigns;
CREATE POLICY "Campaigns insertable by owner"
  ON public.ad_campaigns FOR INSERT TO authenticated
  WITH CHECK (owner_id = (auth.jwt() ->> 'sub'));
