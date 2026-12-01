-- Helo database definition — 006: indexes
-- Every index below backs a query that exists in server/src/features/**.

-- users
CREATE INDEX users_created_at_idx ON users (created_at DESC);
CREATE INDEX users_active_idx ON users (id) WHERE deleted_at IS NULL AND banned = false;
CREATE INDEX users_interests_gin ON users USING gin (interests);

-- stories
CREATE INDEX stories_feed_idx ON stories (created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX stories_privacy_idx ON stories (privacy, created_at DESC) WHERE deleted_at IS NULL;

-- reports
CREATE INDEX reports_open_idx ON reports (created_at DESC) WHERE status = 'open';
CREATE INDEX reports_status_idx ON reports (status, created_at DESC);

-- auth
CREATE INDEX reset_tokens_user_idx ON password_reset_tokens (user_id);
CREATE INDEX reset_tokens_live_idx ON password_reset_tokens (expires_at) WHERE used_at IS NULL;
CREATE INDEX reset_requests_email_idx ON password_reset_requests (email, requested_at DESC);

-- social
CREATE INDEX friends_addressee_idx ON friends (addressee_id, status);
CREATE INDEX friends_requester_idx ON friends (requester_id, status);
CREATE INDEX blocks_blocked_idx ON blocks (blocked_id);

-- consent
CREATE INDEX consent_user_idx ON consent_logs (user_id, created_at DESC);
CREATE INDEX match_messages_session_idx ON match_messages (session_id, created_at);
