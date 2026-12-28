CREATE OR REPLACE FUNCTION gen_unique_ref_id() RETURNS BIGINT AS $$
BEGIN
  RETURN (100000000000 + floor(random() * 89999999999999)::bigint);
END;
$$ LANGUAGE plpgsql;

ALTER TABLE users ADD COLUMN IF NOT EXISTS ref_id BIGINT UNIQUE DEFAULT gen_unique_ref_id();
ALTER TABLE posts ADD COLUMN IF NOT EXISTS ref_id BIGINT UNIQUE DEFAULT gen_unique_ref_id();
ALTER TABLE stories ADD COLUMN IF NOT EXISTS ref_id BIGINT UNIQUE DEFAULT gen_unique_ref_id();
ALTER TABLE messages ADD COLUMN IF NOT EXISTS ref_id BIGINT UNIQUE DEFAULT gen_unique_ref_id();

UPDATE users SET ref_id = gen_unique_ref_id() WHERE ref_id IS NULL;
UPDATE posts SET ref_id = gen_unique_ref_id() WHERE ref_id IS NULL;
UPDATE stories SET ref_id = gen_unique_ref_id() WHERE ref_id IS NULL;
UPDATE messages SET ref_id = gen_unique_ref_id() WHERE ref_id IS NULL;
