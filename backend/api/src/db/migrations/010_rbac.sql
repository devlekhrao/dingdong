CREATE TABLE IF NOT EXISTS rbac_roles (
  name TEXT PRIMARY KEY,
  permissions TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO rbac_roles (name, permissions) VALUES
  ('Admin', ARRAY['home', 'my_cases', 'tickets', 'create_user', 'saw_rules', 'marketing', 'help']),
  ('Trust & Safety', ARRAY['home', 'my_cases', 'saw_rules']),
  ('Customer Support', ARRAY['home', 'tickets', 'create_user', 'help']),
  ('Growth & Marketing', ARRAY['home', 'marketing'])
ON CONFLICT (name) DO NOTHING;
