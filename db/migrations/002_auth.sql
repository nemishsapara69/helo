-- Helo database definition — 002: auth, password resets, admin access, audit

CREATE TABLE password_reset_tokens (
  token_hash  text PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL,
  used_at     timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE password_reset_requests (
  id           bigserial PRIMARY KEY,
  email        citext NOT NULL,
  requested_at timestamptz NOT NULL DEFAULT now(),
  ip           inet
);

-- Single-row table: mirrors the original "one admin passcode" model.
CREATE TABLE admin_credentials (
  id            smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  passcode_hash text NOT NULL,
  claimed_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE audit_log (
  id         bigserial PRIMARY KEY,
  actor      text NOT NULL,
  action     text NOT NULL,
  target     text,
  metadata   jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
