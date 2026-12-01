-- Helo database definition — 001: extensions, enums, users
-- Requires PostgreSQL 15+ (gen_random_uuid is built in).

CREATE EXTENSION IF NOT EXISTS citext;

CREATE TYPE gender_t AS ENUM ('male', 'female', 'non-binary');
CREATE TYPE story_privacy_t AS ENUM ('public', 'community');
CREATE TYPE report_status_t AS ENUM ('open', 'resolved', 'dismissed');
CREATE TYPE friend_status_t AS ENUM ('pending', 'accepted', 'declined', 'blocked');

CREATE TABLE users (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              citext UNIQUE NOT NULL,
  email             citext UNIQUE NOT NULL,
  display_name      text NOT NULL,
  password_hash     text NOT NULL,
  dob               date NOT NULL,
  gender            gender_t NOT NULL DEFAULT 'non-binary',
  country           text NOT NULL DEFAULT 'United States',
  bio               text NOT NULL DEFAULT '',
  avatar            text NOT NULL DEFAULT '',
  interests         text[] NOT NULL DEFAULT '{}',
  language          text NOT NULL DEFAULT 'en',
  auto_translate    boolean NOT NULL DEFAULT true,
  default_mode      text NOT NULL DEFAULT 'just_chat',
  notif_email       boolean NOT NULL DEFAULT true,
  notif_push        boolean NOT NULL DEFAULT false,
  marketing_consent boolean NOT NULL DEFAULT false,
  trust_score       smallint NOT NULL DEFAULT 95 CHECK (trust_score BETWEEN 0 AND 100),
  banned            boolean NOT NULL DEFAULT false,
  banned_reason     text,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  deleted_at        timestamptz
);

-- Keep updated_at honest without application coupling.
CREATE OR REPLACE FUNCTION touch_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_touch_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
