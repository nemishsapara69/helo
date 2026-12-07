# HTTP + Socket API

Base URL: same origin (`/api/...`). All bodies are JSON. Errors are always
`{ "error": "human readable message" }` with a matching status code.

Authentication uses an in-memory access token sent as
`Authorization: Bearer <token>`, plus an HttpOnly `helo_refresh` cookie used only
by `/api/auth/refresh`.

## Health

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/health`, `/healthz` | – | Liveness: service name, version, uptime. No DB call. |
| GET | `/health/live` | – | Cheapest probe, `{ status: 'ok' }`. |
| GET | `/health/ready` | – | 200 only when Postgres answers; includes realtime counters. |
| GET | `/health/deep` | – | Adds RSS memory. For dashboards, not probes. |

## Reference

| Method | Path | Auth | Response |
|---|---|---|---|
| GET | `/api/interests` | – | `{ interests: string[] }` |
| GET | `/api/languages` | – | `{ languages: { code, name, nativeName }[] }` |
| GET | `/api/turn-credentials` | – | `{ iceServers: [...] }` (STUN always, TURN when configured) |

## Auth

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| POST | `/api/auth/signup` | – | `display_name, email, password, dob, age_confirmed, terms_accepted, [gender, country, interests, language, avatar, marketing_consent]` | 202 `{ verificationToken, email }`; no session until verification |
| POST | `/api/auth/login` | – | `email, password` | Verified: 200 `{ accessToken, user }` + refresh cookie. Unverified: 202 `{ verificationToken, email }` |
| POST | `/api/auth/verify-email` | verification token | `{ verificationToken, code }` | 200 `{ accessToken, user }` + refresh cookie; code is single-use |
| POST | `/api/auth/resend-verification` | verification token | `{ verificationToken }` | `{ verificationToken, email }`; 429 if sending is rate-limited |
| POST | `/api/auth/refresh` | cookie | – | `{ accessToken, user }`; requires same-origin or `X-Requested-With` |
| POST | `/api/auth/logout` | – | – | `{ ok: true }`, clears cookie |
| POST | `/api/auth/forgot-password` | – | `email` | `{ ok, message }` — identical for unknown emails |
| POST | `/api/auth/reset-password` | – | `token, password` | `{ ok, message }`; token is single-use, 1h TTL |

Signup rules: display name 2–40 chars, password ≥ 8, age 18–120 computed from
`dob`, both consent flags must be `true`, at most 5 known interests. Slug is
derived from the display name with a numeric suffix on collision. `trust_score`
starts at 95.

Email codes expire after ten minutes, allow five incorrect guesses, and are
stored as keyed hashes. Sending is limited per account to once per minute and
five times per hour. Existing unverified accounts must sign in and verify; old
access and refresh tokens do not grant access until verification. Verification
uses `GMAIL_EMAIL_FROM` and `GMAIL_APP_PASSWORD`, or the configured SMTP server.
If verification email delivery fails, the user can retry by signing in again.
Email templates use a publicly hosted Helo logo rather than a MIME image
attachment. `EMAIL_LOGO_URL` optionally overrides the default with a public
HTTPS image URL; recipients may need to enable remote images in their mail app.

## Users

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/users/me` | bearer | `{ user }` |
| PATCH | `/api/users/me` | bearer | Partial profile update; unknown fields ignored |
| POST | `/api/users/me/delete` | bearer | Soft delete + PII anonymisation, clears cookie |
| GET | `/api/users/me/export` | bearer | JSON attachment: `{ exported_at, account, stories }` |
| GET | `/api/users/profile/:slug` | – | Public profile of a non-banned, non-deleted user |
| POST | `/api/users/session/:id/block` | bearer | Blocks the partner in that session |

## Stories

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/stories` | optional | Anonymous callers see `public` only; logged-in see `community` too. Newest 100. |
| POST | `/api/stories` | bearer | `title (3–120), caption (5–500), [category, media_url, privacy, location]`. Unsafe media URLs fall back to the bundled default image. |

## Reports and consent

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/api/reports` | – | Guests allowed. `reason` must be a known reason id. |
| POST | `/api/consent-proxy` | optional | Records `{ essential, analytics, translation_memory }` with IP + user agent |
| POST | `/api/unsubscribe` | – | Adds an email suppression and disables marketing notifications |

## AI

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/api/ai/icebreaker` | – | `{ mode?, shared_interests? }` → `{ icebreaker }`; 503 without `GEMINI_API_KEY` |
| POST | `/api/ai/translate` | – | `{ text, target_language, source_language? }` → `{ translatedText, detectedSource }` |

## Admin

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/admin/status` | optional | `{ configured, usingEnvPasscode, authenticated }` |
| POST | `/api/admin/claim` | – | First-run only; 409 once claimed or when `ADMIN_PASSCODE` is set |
| POST | `/api/admin/login` | – | `{ passcode }` → `{ adminToken }` |
| GET | `/api/admin/overview` | admin | Stats, reports, users |
| POST | `/api/admin/reports/:id/resolve` | admin | Toggles open ↔ resolved |
| POST | `/api/admin/users/:id/toggle-ban` | admin | Toggles `banned` |

Rate limits (per IP, in-process): signup 10/h, login 20/15min, password reset 8/h,
reports 30/10min, AI 30/min, admin auth 10/15min. Limits are disabled when
`NODE_ENV=test`.

## Socket.IO

Connect to the same origin, path `/socket.io`. Guests are allowed; pass a token as
`auth.token` or inside `join-queue` to be matched as a registered user.

### Client → server

| Event | Payload | Purpose |
|---|---|---|
| `join-queue` | `{ token?, displayName?, country?, gender?, genderFilter?, countryFilter?, mode?, callMode?, language?, interests?, autoTranslate? }` | Enter matchmaking |
| `next` | – | Skip current partner and stop searching |
| `leave-session` | – | End the call and leave the queue |
| `typing` | `{ isTyping }` | Relay typing state |
| `send-message` | `{ text }` | Send a chat message (max 2000 chars) |
| `get-icebreaker` | – | Ask the server for an AI opener for this session |
| `friend-request` | – | Ask the partner to connect |
| `friend-accept` | – | Accept, persisting the friendship for registered users |
| `offer` / `answer` | `{ sdp }` | WebRTC signaling relay |
| `ice-candidate` | `{ candidate }` | WebRTC ICE relay |
| `rate-partner` | `{ userId, rating: 'up' \| 'down' }` | Adjust trust score (+1 / −3) |

### Server → client

| Event | Payload |
|---|---|
| `queue-status` | `{ status: 'searching', position, online }` |
| `queue-error` | `{ error }` (e.g. banned account) |
| `matched` | `{ session_id, is_initiator, mode, call_mode, shared_interests, other_user }` |
| `partner-left` | `{ session_id, reason }` — reason: `ended`, `skipped`, `disconnected`, `requeued` |
| `receive-message` | `{ id, sender: 'me' \| 'partner', senderName, text, translatedText?, translatedTo?, timestamp }` |
| `typing` | `{ isTyping }` |
| `icebreaker` | `{ text }` |
| `icebreaker-error` | `{ error }` |
| `friend-request` | `{ fromSocketId }` |
| `friend-accepted` | `{ users: [{ id, display_name }] }` |
| `online-count` | `{ online, searching, inCalls }` |
| `speed-round-tick` | `{ remaining }` (seconds, `speed_round` mode only) |
| `speed-round-ended` | `{ session_id }` |
| `server-error` | `{ event, error }` — unexpected handler failure |

## Compatibility notes

These event names and payload fields are a hard contract with the client. Adding
fields is safe; renaming or removing them is a breaking change.
