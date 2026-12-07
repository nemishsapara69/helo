# Helo user plans and permissions

Research and proposal, reviewed 2026-12-07. Helo's subscription plans are not
implemented or approved. Limits and features below are recommendations for
product review, not current promises or confirmed competitor pricing.

## Comparable platforms

| Platform | What its official sources describe | Lesson for Helo |
|---|---|---|
| Azar | Free video chat; some region and gender preferences use purchased Gems. Subscription benefits vary by tier and may change. | Matching preferences can be paid conveniences, but matches depend on available people. [Azar video chat](https://azarlive.com/tr/live/), [subscription benefits](https://help.azarlive.com/hc/it/articles/360053354134-What-are-the-Azar-Plus-and-Azar-Premium-Azar-Supreme-benefits) |
| HelloTalk | Free users receive 10 translations a day; VIP has unlimited translations. VIP also includes discovery and language tools. | Provide enough free translation to try a real conversation; offer more to frequent users. [Translation FAQ](https://www.hellotalk.com/en/faq/hellotalk-basics/265), [VIP overview](https://www.hellotalk.com/en/blog/is-hellotalk-free) |
| Tandem | Its translation guide describes three free translations daily and unlimited with Pro; Pro offers additional discovery and language tools. | Translation and discovery are understandable paid benefits. [Translation guide](https://tandem.net/blog/in-app-message-translation), [Tandem Web](https://tandem.net/pages/tandem-web) |

These are different products and their features, limits, and prices can vary by
platform, country, and date. Sources do not establish Helo pricing or costs.

## What Helo has today

The repository has regular user accounts, a separate Admin authentication flow,
text/audio/video chat, stories, matching preferences, and a Gemini translation
endpoint. Google sign-in has a frontend placeholder but no complete OAuth flow.
There is no implemented Free/Pro/Plus entitlement or subscription system. The
proposed additions below must not be advertised as already available.

## Plan overview

| Plan | Intended user | Billing | Main access level |
|---|---|---|---|
| `FREE` | New and casual users | No charge | Core Helo experience with fair-use limits |
| `PRO` | Frequent users | Paid subscription | Higher limits and enhanced communication features |
| `PLUS` | Frequent users who need more translation | Higher paid subscription | Higher usage allowance and optional premium conveniences |
| `ADMIN` | Helo staff only | Internal | Platform management and moderation; not a subscription |

`ADMIN` is an authorization role, not a customer subscription. An Admin must
not receive Admin permissions merely by selecting a plan or presenting a plan
key from the client.

## Capabilities by plan

| Capability | Free | Pro | Plus | Admin |
|---|---:|---:|---:|---:|
| Create account and sign in | Yes | Yes | Yes | Internal only |
| Email/password authentication | Yes | Yes | Yes | Separate admin authentication |
| Google sign-in | Planned | Planned | Planned | Separate admin authentication |
| Text chat | Yes | Yes | Yes | For testing/support only |
| Audio chat | Yes | Yes | Yes | For testing/support only |
| Video chat | Yes | Yes | Yes | For testing/support only |
| Text translation | Limited allowance | Higher allowance | Highest allowance | No automatic access to private conversations |
| Create community stories | Yes | Yes | Yes | Moderation/support access |
| View public stories and profiles | Yes | Yes | Yes | Yes |
| Profile customization | Existing basic profile | Basic profile | Basic profile | Staff profile where applicable |
| Interests and language matching | Yes | Yes | Yes | Yes |
| Data export | Yes | Yes | Yes | User-support access where authorized |
| Delete/deactivate own account | Yes | Yes | Yes | Admin-managed workflow for staff |
| Matching preferences | Existing basic preferences | Basic preferences | Basic preferences | Internal tools only |
| Advanced matching preferences | No | Proposed | Proposed | No guarantee of available matches |
| Priority matching | No | No | Optional experiment | No |
| Report, block, skip and end call | Yes | Yes | Yes | Moderation tools |
| AI icebreakers | Standard allowance, proposed | Higher allowance, proposed | Highest allowance, proposed | No automatic access to private conversations |
| Purchase/upgrade prompts | Eligible | Manage subscription | Manage subscription | Not applicable |

## Suggested limits

These figures are illustrative starting hypotheses, not validated costs or
approved quotas. Validate usage, AI and infrastructure cost, availability, and
conversion before launch. Product configuration must state the reset time and
time zone. One translation means one successfully returned translation request;
set a separate per-request character cap. Failed requests do not consume quota.

| Limit | Free | Pro | Plus |
|---|---:|---:|---:|
| Accounts created from one IP | 3 maximum | 3 maximum | 3 maximum |
| Successful text translations per day | 10 | 100 | 300 |
| AI icebreakers per day | 5 | 25 | 100 |
| Stories, photos, interests and chat sessions | Existing product limits and abuse controls | Same as Free until separately approved | Same as Free until separately approved |

Limits must be enforced by the backend. A frontend label, hidden button, or
client-provided plan value is not an authorization control.

Translation quotas are per account and shared across chat and the homepage
preview. Automatic translations count per successful translated message; avoid
charging twice for a retry of the same request. At the limit, show a clear
reset time and optional upgrade action; original messages and chat remain
available. A paid plan never promises a specific partner or wait time.

## Product decisions before launch

- Confirm plan names, monthly/annual prices, markets, trial, and tax treatment.
- Measure translation cost and choose final quotas and maximum message length;
  decide whether Plus needs additional benefits that justify its price.
- Decide which existing country, gender, language and interest filters remain
  free; preserve existing user expectations and assess matching availability.
- Decide whether priority matching is fair and practical before promising it.
- Define story/profile limits, subscription cancellation and downgrade behavior.
- Confirm the privacy and operational implications of the requested three
  accounts per IP, including shared networks, IPv6 and legitimate appeals.

## Admin permissions

Admins should have a separate permission set with least-privilege scopes:

- `admin.users.read`: view approved user-management fields.
- `admin.users.manage`: create, suspend, reactivate, or manage accounts.
- `admin.content.moderate`: review reports, stories, and safety actions.
- `admin.billing.manage`: manage plans, entitlements, refunds, and billing state.
- `admin.config.manage`: change safe feature flags, quotas, and purchase prompts.
- `admin.audit.read`: view audit events and operational history.

Every sensitive Admin action should record the actor, target, action, reason,
timestamp, and request metadata without storing passwords, tokens, or unnecessary
personal data.

## Plan assignment rules

1. Every newly registered customer starts on `FREE`.
2. The client cannot choose `PRO`, `PLUS`, or `ADMIN` during signup.
3. `PRO` and `PLUS` changes require a trusted billing or Admin workflow.
4. Billing webhooks must be verified before changing a paid entitlement.
5. Failed, cancelled, or expired billing returns the customer to `FREE` after
   any configured grace period.
6. Plan changes must be idempotent and recorded in an audit trail.
7. Admin access is granted only through the separate Admin authorization flow.
8. A plan key identifies an entitlement or feature only; it must not be treated
   as a secret credential or accepted as proof of Admin identity.

## Account lifecycle

Customer accounts should use these states:

```text
ACTIVE -> DEACTIVATED -> DELETED/ANONYMIZED
   ^           |
   +-----------+  reactivation within retention window
```

- `ACTIVE`: normal access according to the current plan.
- `DEACTIVATED`: login and product access blocked; retention data preserved.
- `REACTIVATED`: restored during the retention window after authorization.
- `DELETED` or `ANONYMIZED`: permanent cleanup after six months, subject to
  legal, billing, audit, and recovery requirements.

The cleanup job must be scheduled, retryable, idempotent, observable, and
unable to delete accounts that were reactivated or are otherwise still active.

## Required backend model

The eventual user/account model should include at least:

```text
plan: FREE | PRO | PLUS
role: USER | ADMIN
status: ACTIVE | DEACTIVATED | DELETED
plan_key: nullable server-managed identifier
plan_started_at
plan_expires_at
created_at
first_seen_at
last_login_at
deactivated_at
scheduled_deletion_at
```

Recommended backend services:

- `planEntitlements`: one source of truth for feature access and quotas.
- `requirePlan(feature)`: reusable authorization middleware/service.
- `requireAdmin(permission)`: separate Admin permission check.
- `usageQuota`: atomic usage counting and monthly reset behavior.
- `accountLifecycle`: deactivation, reactivation, and six-month cleanup.

## Security requirements

- Normalize email addresses and enforce a database-level unique constraint.
- Allow no more than three account creations from one normalized IP address.
- Make the IP limit safe under concurrent signup requests.
- Store passwords only as strong salted hashes.
- Never trust plan, role, quota, or entitlement values from the browser.
- Do not expose password hashes, tokens, plan keys, internal audit data, or
  billing-provider secrets in user APIs.
- Apply rate limits to signup, login, translation, stories, and Admin endpoints.
- Log entitlement changes safely without logging passwords, tokens, or full
  private message content.

## Implementation checklist

- [ ] Add database enums/constraints for plan, role, and lifecycle status.
- [ ] Add plan, entitlement, quota, and billing-state tables.
- [ ] Add normalized-email and IP-account tracking constraints/indexes.
- [ ] Add server-side plan and Admin authorization middleware.
- [ ] Add protected Admin user-management APIs.
- [ ] Add usage counters and quota enforcement.
- [ ] Add deactivation, reactivation, and six-month cleanup job.
- [ ] Add billing/webhook integration for Pro and Plus.
- [ ] Add tests for duplicate email, IP limits, plan escalation, quotas,
  lifecycle transitions, and Admin permissions.
- [ ] Update API documentation and seed/test accounts.
