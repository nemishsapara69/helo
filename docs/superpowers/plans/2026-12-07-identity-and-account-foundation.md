# Helo Identity and Account Foundation Implementation Plan

> **For implementation:** Work task by task, with a failing behavioral test before each implementation and a review at each phase gate. This document is a proposal for review, not an authorization to deploy.

**Goal:** Establish secure user accounts, a bootstrapped Super Admin, permission-based administration, verified email, reliable account recovery, and profile lifecycle management without integrating payments.

**Architecture:** PostgreSQL is authoritative for users, roles, permissions, token state, and audit records. The Node API authenticates each request and enforces permissions and account state server-side. Email is delivered through a configured SMTP transport with retryable delivery; frontend pages consume the API and never decide authorization.

**Tech stack:** Existing Node/Express/TypeScript, PostgreSQL migrations, Redis where appropriate for shared rate limiting, Nodemailer, Next.js, Vitest and Playwright.

**References:** [User plans](../../UserPlan.md), [database schema](../../DATABASE.md), [API reference](../../API.md); LwHub's `src/rest/middlewares/has-permission.js`, `src/boot/create-permission-roles.js`, and `src/modules/otp-verification/` are reference patterns, not code to copy uncritically.

## Decisions and current state

- **Signup assumption for review:** public self-signup with email OTP; Super Admin can also invite or create staff. The preceding “Yes” did not specify which signup option was intended, so confirm before building this flow.
- Bootstrap uses `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` as deployment secrets only on first creation; persist a salted password hash and never overwrite an existing password on restart. Define an audited recovery procedure separately; do not treat changing an environment variable as password rotation.
- No payment provider or paid entitlements in these phases. Keep `FREE`, `PRO`, and `PLUS` as future plan concepts; all ordinary accounts start `FREE` if a plan field is introduced.
- Product decision needed: whether verification is required for existing users, Super Admin OTP/MFA, OTP validity and retry policy, SMTP provider and delivery guarantees, IP limit exceptions, and exact deletion retention policy.
- Helo has signup, password reset, SMTP, profiles and a separate Admin passcode. The reset link is currently sent to the application logger even in production; remove that exposure in Phase 1. Existing deletion immediately anonymizes some fields and cannot meet reversible six-month deactivation.
- Do not log passwords, OTPs, reset links, bearer tokens or secrets. A user-visible error must not reveal whether a login, reset or OTP recipient exists unless the operation requires authenticated ownership.
- Safety and access checks apply equally to every customer plan. Database migrations are append-only; preserve existing data and do not modify applied migrations.
- Never claim zero bugs: release requires the checks below, review, and monitoring.

## Phase 1 — Identity, Super Admin, and verified email

**Deliverable:** Existing accounts continue to work under a documented migration policy; Super Admin is provisioned securely; new public signups can verify email and recover passwords; staff operations are protected by explicit permissions.

### 1. Schema and compatibility

**Files:** add migration after `db/migrations/006_indexes.sql`; modify `server/node-server/src/features/users/users.types.ts`, `users.repo.ts`, `users.repo.writes.ts`, `users.mapper.ts`; regenerate `docs/DATABASE.md`.

- [ ] Add account status and email verification timestamp, and normalized user-role, role-permission, OTP challenge and audit storage. Separate staff role from future customer plan. Set a deliberate migration policy for existing users after product approval; do not silently mark addresses verified without that decision.
- [ ] Add uniqueness and foreign keys; make challenge creation/consumption transactional. Preserve existing IDs, hashes, profile data and stories.
- [ ] Test migration from empty and from a representative pre-migration database, repeated migrations, uniqueness, and schema documentation sync. Rehearse restore from a backup; document rollback that preserves newly written data.

### 2. Super Admin bootstrap and authorization

**Files:** `server/node-server/src/config/env.ts`, `src/features/admin/`, `src/middleware/admin.ts`, `src/middleware/auth.ts`, `src/db/seed.ts` or a dedicated bootstrap entry point, `docker-compose.yml`, `.env.example` (names and examples only); tests in `server/node-server/tests/integration/`.

- [ ] Define `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD`; require both together when bootstrap is requested. Normalize email; hash the initial password with the project's password hashing. Bootstrap is an explicit one-time operation with a database uniqueness constraint and audit event. Do not ship a default password.
- [ ] Resolve an existing account with that email through an explicit, reviewed migration procedure; never silently elevate it. Multiple app instances must not create multiple Super Admins. Keep secrets out of logs, source control, API responses and image layers.
- [ ] Define stable permission keys including `users.read`, `users.manage`, `roles.manage`, `reports.manage`, and `audit.read`. Authenticate first, reject inactive users, deny by default, and evaluate assigned permissions server-side. Only Super Admin can assign privileged roles or change permission definitions. Document whether a Super Admin bypasses all permissions.
- [ ] Replace or explicitly disable the legacy Admin claim/passcode endpoints in production after migration; invalidate old admin tokens at cutover. Staff login and sessions identify an individual actor.
- [ ] Tests: fresh bootstrap; restart with same/different environment password leaves hash unchanged; duplicate/concurrent bootstrap; missing/invalid configuration; existing email collision; blocked or deactivated staff; old token after cutover; no secret in logs. Verify every privileged endpoint for anonymous, regular user, limited Admin, authorized Admin and Super Admin, including direct API calls and forged role/plan values. Permission revocation must take effect on the next request.

### 3. Signup and email OTP

**Files:** `src/features/auth/auth.router.ts`, `auth.schemas.ts`, `auth.service.ts`, `auth.repo.ts`; add focused OTP service/handlers; `src/middleware/rate-limit.ts`; `client/src/screens/login/`; integration tests in `server/node-server/tests/integration/auth.test.ts`, browser cases in `e2e/auth.spec.ts`.

- [ ] Generate six-digit codes with cryptographic randomness. Store a keyed verifier rather than plaintext, with purpose, expiry, attempt count and consumed state. Set initial proposed policy to 10 minutes, 5 verification attempts, 60-second resend cooldown, and 5 sends per email per 10 minutes; confirm values before implementation. Store OTP secrets server-side and exclude them from logs and responses.
- [ ] Create signup, verification, resend and recovery states with atomic single-use verification. Require email verification for new accounts before issuing a full product session. Resend invalidates the previous code. Use generic public responses to limit enumeration.
- [ ] Enforce rate limits per normalized email and IP across instances using atomic operations and expiry; define trusted proxy behavior and fail-closed behavior when the shared limiter is unavailable. Do not derive client IP from untrusted forwarding headers.
- [ ] Tests: valid code, expiry boundaries, wrong code, maximum attempts, resend cooldown, old-code invalidation, concurrent verification/replay, duplicate normalized email and concurrent signup. Test registration with missing or broken SMTP and restart/retry recovery; no account should appear verified without a valid code.
- [ ] Rate tests: burst above each limit on one email, one IP with multiple emails, one email across IPs, concurrent requests at the boundary, TTL reset, and unavailable Redis. Verify no cross-account lockout and no OTP in logs or API bodies.

### 4. Password reset and welcome email

**Files:** `src/features/auth/forgot-password.handler.ts`, `reset-password.handler.ts`, `auth.service.ts`, `auth.repo.ts`, `src/lib/mailer.ts`; `client/src/screens/login/` and `client/src/screens/misc/ResetPasswordPage.tsx`.

- [ ] Remove production and structured logging of reset links. Generate a random one-time reset token, store its hash, expire it after one hour, consume it atomically with the password update, and revoke active sessions/refresh credentials according to the chosen session design. Reset requests return the same response for existing and nonexistent addresses.
- [ ] Send a welcome email only after successful verification. Use an idempotent delivery record/outbox with a unique event identifier, bounded retries and monitoring. Escape user-controlled text in HTML. For SMTP outages, report pending delivery and retry without leaking secrets; do not mark an email sent before transport acceptance.
- [ ] Tests: valid/expired/used tokens, two simultaneous resets with one token, new password login, old password and old session rejection, generic reset response, invalid SMTP and retry, duplicate verification/event processing, welcome-mail content escaping, and secret-free logs. Check that successful signup is not rolled back merely because welcome delivery is delayed.
- [ ] Rate tests: reset requests and token attempts per IP and account, distributed bursts, reset window expiry and limiter outage. Verify rate limits are shared across instances.

### Phase 1 gate

- [ ] Run `npm --prefix server/node-server run typecheck`, `npm --prefix server/node-server test`, `npm --prefix client run typecheck`, `npm --prefix client test`, and `npm run db:docs:check`.
- [ ] Run Playwright signup, verification, login, reset and privileged-route journeys against a dedicated test database and disposable SMTP sink. Verify no real emails are sent.
- [ ] Review migration/rollback, logs, permission matrix, concurrency and rate tests; confirm Super Admin bootstrap and legacy Admin cutover in a staging deployment. Stop if any critical case fails.

## Phase 2 — Profiles, administration, and account lifecycle

**Deliverable:** Users can safely manage their profiles and account lifecycle; authorized staff can manage users and audit actions; deactivated accounts can recover during the approved retention window.

### 5. Profiles and user management

**Files:** `src/features/users/`, `src/features/admin/`, `client/src/screens/settings/`, `client/src/screens/admin/`, `docs/API.md`; integration tests `server/node-server/tests/integration/users.test.ts`, `admin.test.ts`; browser tests `e2e/settings.spec.ts`.

- [ ] Define approved profile fields, validation, upload/URL policy and public/private response DTOs. Users can read and update only their own private profile. Public responses exclude email, birth date, credentials, internal flags and deleted/banned accounts.
- [ ] Add permission-protected admin user list/detail and create/invite workflows with paging, bounded page size, newest-first stable sorting, search and status filters; return only the fields required by the permission. Store `created_at` and optional last-login timestamp; calculate account age from server time.
- [ ] Test valid/invalid profile values, cross-user access, direct field injection (`role`, `plan`, `banned`, verification state), deleted/banned visibility, duplicate email, deterministic pagination, account age boundaries, and secrets absent from all responses. Cross-test each admin operation against the role matrix and newly revoked permissions.
- [ ] Rate tests: profile updates, list/search, invitation and public-profile requests per account/IP; verify bounded paging and service behavior under concurrent requests.

### 6. Deactivation, reactivation and cleanup

**Files:** new migration; `src/features/users/me.delete.handler.ts`, `users.repo.writes.ts`, authentication/session middleware, a dedicated cleanup worker, `client/src/screens/settings/`, `docs/RUNBOOK.md`.

- [ ] Replace immediate anonymization with a transactional deactivation state, deactivation timestamp and scheduled deletion timestamp. Revoke sessions and prevent login/API/realtime access immediately; hide profile and stories according to approved policy. Preserve recoverable data for the approved six-month period.
- [ ] Provide an identity-verified reactivation flow during the window. Cleanup selects only eligible, still-deactivated accounts, handles related records according to approved retention rules, anonymizes/deletes in a transaction, and is idempotent, observable and retryable. Avoid silently promising legal compliance; obtain appropriate policy review.
- [ ] Tests: deactivate with active HTTP and WebSocket sessions; login, refresh and protected API denied; reactivation before deadline restores allowed data; attempt after deadline denied; boundary date, leap/month-end dates, cleanup reruns, failure and retry, concurrent reactivation vs cleanup, and no deletion of active accounts. Check reporting and retained billing/audit references per policy.
- [ ] Rate tests: deactivation and recovery requests per account/IP; concurrent retries; generic recovery responses and limits after restart.

### 7. Release and operational verification

- [ ] Add API contract and environment documentation, SMTP configuration and alerting, bootstrap/recovery instructions, audit retention, quota and limiter operations, account lifecycle, backup and rollback runbooks. Regenerate database documentation.
- [ ] Run all Phase 1 checks plus full server, client, E2E and Docker Compose smoke tests. Test migrations with representative old data and staging restore; exercise SMTP, limiter outage, expired OTP and one full deactivation/reactivation journey.
- [ ] Review authorization for every endpoint and socket event; confirm no secrets or private content in logs, and check existing user and Admin migration. Deploy only after review, monitoring, and explicit release decision.

## Cross-feature regression matrix

| Scenario | Expected result |
|---|---|
| Unverified user calls chat, profile update, stories, or Admin API | Denied according to the agreed verification policy; verification/resend remain accessible |
| Verified user changes role or plan in a profile request | Rejected or ignored; persisted role and plan unchanged |
| Admin with `users.read` attempts role assignment | Denied; audit event contains actor and action without secrets |
| Permission revoked during an active staff session | Next protected request denied |
| Deactivated user presents old access/refresh token or socket | Denied; no active session can continue |
| OTP expires or is consumed while two requests race | At most one succeeds; account state remains consistent |
| Password reset races another reset | At most one consumes the token; no partial password/session update |
| Cleanup races reactivation | Only one valid state transition wins; active user data is preserved |
| SMTP or limiter unavailable | Defined error/retry; no bypass of verification or rate limits |
| Existing regular user after migration | Profile, existing data and permitted login behavior match the approved migration policy |

## Review checklist

- [ ] Confirm public self-signup vs invitation-only, existing-user verification policy, staff creation and Super Admin recovery.
- [ ] Approve SMTP provider, email templates, OTP timing/limits, session revocation, six-month retention and IP exceptions.
- [ ] Confirm deployment/rollback ownership and acceptance criteria for each phase before implementation.
