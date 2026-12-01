-- Helo database definition — 005: consent, email suppression, match history (optional)

CREATE TABLE consent_logs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid REFERENCES users(id) ON DELETE SET NULL,
  preferences jsonb NOT NULL,
  ip          inet,
  user_agent  text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE email_suppressions (
  email      citext PRIMARY KEY,
  reason     text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Match history is opt-in: the app never writes here unless CHAT_PERSISTENCE=true.
CREATE TABLE match_sessions (
  id         text PRIMARY KEY,
  mode       text NOT NULL,
  call_mode  text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at   timestamptz,
  end_reason text
);

CREATE TABLE match_messages (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL REFERENCES match_sessions(id) ON DELETE CASCADE,
  sender_id  text NOT NULL,
  body       text NOT NULL,
  translated_body text,
  created_at timestamptz NOT NULL DEFAULT now()
);
