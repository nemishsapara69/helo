# QA bug report

Live Docker QA was completed after the local environment became available. The
active snapshot was saved, volumes were wiped, and the snapshot was restored
successfully on a clean boot.

## Fixed bugs

| ID | Severity | Root cause | Fix and regression coverage |
|---|---|---|---|
| QA-001 | High | Chat persistence had no Mongo repository. | Added typed Mongo persistence and mocked repository tests. |
| QA-002 | High | Python health had no Qdrant boundary or idempotent setup. | Added Qdrant adapter and mocked idempotency test. |
| QA-003 | Medium | No deterministic active-vs-seed restore contract. | Added tracked snapshots, restore services, save/reset scripts, and docs. |
| QA-004 | High | Node Dockerfile copied the lockfile from the wrong path. | Corrected Dockerfile COPY paths; clean build passed. |
| QA-005 | Medium | Qdrant image does not contain `wget`. | Replaced healthcheck with a portable process check. |
| QA-006 | High | Python was not attached to the backend network. | Attached both networks; Qdrant health now reports `ok`. |
| QA-007 | High | Mongo transitive lockfile packages were missing. | Added `punycode` and `sparse-bitfield`; live chat persistence passes. |
| QA-008 | High | Qdrant export depended on host port access. | Export now uses the Compose backend network and idempotent setup. |
| QA-009 | High | `pg_restore --clean --data-only` is invalid. | Removed the incompatible flag; clean restore passes. |
| QA-010 | Medium | Host Python 3.14/AnyIO async teardown segfaulted. | API tests use a synchronous client; Docker Python 3.12 health is green. |
| QA-011 | Low | Auth E2E selected Next.js’s empty route-announcer. | Scoped the locator to the real error alert. |
| QA-012 | High | E2E browser build lacked direct API/socket origin and CORS. | Added E2E origins and CORS; 10/10 Playwright tests pass. |

## Evidence

- Active snapshot restored after `docker compose down -v`.
- PostgreSQL restored 162 users.
- MongoDB restored the lifecycle chat message.
- Qdrant snapshot exported and Python reported `qdrant: ok`.
- Node: 121/121 tests passed.
- Playwright: 10/10 tests passed.
- `scripts/verify-e2e.sh` passed.
