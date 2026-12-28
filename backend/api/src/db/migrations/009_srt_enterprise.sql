ALTER TABLE users ADD COLUMN IF NOT EXISTS messaging_disabled BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE support_cases ADD COLUMN IF NOT EXISTS alert_id TEXT;
ALTER TABLE support_cases ADD COLUMN IF NOT EXISTS unique_alert_id TEXT;
ALTER TABLE support_cases ADD COLUMN IF NOT EXISTS alert_for TEXT;
ALTER TABLE support_cases ADD COLUMN IF NOT EXISTS queue TEXT DEFAULT 'General Triage';
ALTER TABLE support_cases ADD COLUMN IF NOT EXISTS tower TEXT DEFAULT 'Trust & Safety';
ALTER TABLE support_cases ADD COLUMN IF NOT EXISTS attachment_url TEXT;

CREATE TABLE IF NOT EXISTS case_action_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES support_cases(id) ON DELETE CASCADE,
  actor TEXT NOT NULL DEFAULT 'srt-reviewer',
  action TEXT NOT NULL,
  note TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS account_action_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  field_changed TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
