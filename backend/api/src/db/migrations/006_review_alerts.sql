CREATE TABLE IF NOT EXISTS alert_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  product TEXT NOT NULL CHECK (product IN ('Auth', 'DMs', 'Posts', 'Stories', 'Reels', 'Live', 'Calls')),
  metric TEXT NOT NULL,
  threshold INTEGER NOT NULL CHECK (threshold > 0),
  window_minutes INTEGER NOT NULL DEFAULT 10,
  severity TEXT NOT NULL DEFAULT 'high' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE support_cases ADD COLUMN IF NOT EXISTS product TEXT NOT NULL DEFAULT 'Auth';
ALTER TABLE support_cases ADD COLUMN IF NOT EXISTS rule_id UUID REFERENCES alert_rules(id) ON DELETE SET NULL;
