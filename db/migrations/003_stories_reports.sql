-- Helo database definition — 003: stories and moderation reports

CREATE TABLE stories (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id     uuid REFERENCES users(id) ON DELETE SET NULL,
  author_name   text NOT NULL,
  author_handle text NOT NULL,
  category      text NOT NULL DEFAULT 'Friendship',
  title         text NOT NULL,
  caption       text NOT NULL,
  media_url     text NOT NULL,
  privacy       story_privacy_t NOT NULL DEFAULT 'public',
  location      text NOT NULL DEFAULT 'Global',
  created_at    timestamptz NOT NULL DEFAULT now(),
  deleted_at    timestamptz
);

CREATE TABLE reports (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id       text,
  reporter_id      text,
  reported_user_id text,
  reported_name    text NOT NULL DEFAULT 'Anonymous Partner',
  reason           text NOT NULL,
  details          text NOT NULL DEFAULT '',
  status           report_status_t NOT NULL DEFAULT 'open',
  created_at       timestamptz NOT NULL DEFAULT now(),
  resolved_at      timestamptz,
  resolved_by      text
);
