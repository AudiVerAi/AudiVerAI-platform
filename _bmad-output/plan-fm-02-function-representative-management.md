---
title: 'FM-02 Function Representative Management and Assignment History'
type: feature
ticket: ''
created: '2026-12-15'
status: built
baseline_revision: '3bf5ef1d2e864796475e2ee72e3da9f3606b3264'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - AGENTS.md
  - server/AGENTS.md
  - docs/README.md
  - docs/product/overall-product-development-engineering-plan.md
  - docs/product/functional-requirements/function-management/FM-02-function-representative-management-SDD.md
  - docs/architecture/overall-product-architecture-baseline.md
  - docs/architecture/architecture-decisions/ADR-AR-01-tenancy.md
  - docs/architecture/architecture-decisions/ADR-AR-03-functions-programme-coverage.md
  - docs/engineering/rbac-specification.md
  - docs/approvals/decision-and-approval-register.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Success signal:** FM-02 SDD v0.1.1 acceptance criteria are implemented and verified to the extent the existing environment permits, with migration and permission seed source prepared but neither applied nor executed.

**Problem:** Existing Functions have no effective-dated representative assignments or assignment history. FM-02 adds organization-scoped PRIMARY/BACKUP management while preserving existing Function behavior and the approved RBAC boundary.

**Approach:** Extend the existing Prisma/Nest Functions module and Angular Function detail view. Enforce interval invariants transactionally under a Function-row lock, retain lifecycle history, and verify role, tenant, UI, and regression behavior.

## Boundaries & Constraints

**Always:** Follow FM-02 SDD v0.1.1 and FM02-AC-01–13 exactly. Use `functions.view` for reads and `functions.assign_representatives` for Organization Admin mutations. Preserve UTC date-only half-open intervals, primary coverage, cross-designation duplicate prevention, tenant composite relations, and row-based actor history. Preserve the current dirty worktree and unrelated user content.

**Never:** Apply the migration; execute the permission seed; modify live database records; deploy; commit, push, stage the whole tree, or use destructive Git operations. Do not add programme mapping, audit cycles, occurrence generation, audit planning, new dependencies, or schema/API/security behavior beyond FM-02.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| FM02-AC-01/09 | Assign/tenant boundary | Active or foreign/inactive user/Function | Tenant-only row; preserve history | Reject; foreign/missing is 404 |
| FM02-AC-02/03/04 | Interval invariant | PRIMARY/BACKUP date ranges | Half-open UTC ranges; exact coverage, no same-user overlap | 400 invalid dates; 409 conflict |
| FM02-AC-05/06 | Transition/end | Cutover, replacement, existing backups | One atomic transition; no orphan backup | 409 and full rollback |
| FM02-AC-07 | Deactivation | Current/future assignment exists | Function unchanged | 409; no cascade |
| FM02-AC-10/11 | Role/UI | Admin, Auditor, Reviewer | Admin manages; others read; no response email | 403 for unauthorized mutation |

</frozen-after-approval>

## Code Map

- `server/prisma/schema.prisma`; new `server/prisma/migrations/20261215120000_add_function_representative_assignments/migration.sql`; `server/prisma/seed.mjs` — additive model/migration and permission source only.
- `server/src/functions/functions.controller.ts`, `functions.service.ts`, `dto/` (five SDD DTOs), controller/service specs, and `server/test/functions-representatives.e2e-spec.ts` — extend current guarded Functions module, transactions and Vitest patterns; use E2E DB only if clearly disposable MySQL 8.4 exists.
- `client/src/app/core/services/functions.service.ts`, its spec, tracked `auth.service.ts`, and Function page `.ts/.html/.scss` plus new page spec — use existing HTTP, permission mirror and detail view; preserve dirty content.
- Approval register, FM-02 SDD v0.1.1, traceability matrix, change log, and new FM-02 implementation record — preserve version and record actual evidence.

## Tasks & Acceptance

**Execution:**
- [x] Record the owner’s existing exact FM-02 v0.1.1 authorization; mark the SDD in progress without changing its version or requirements.
- [x] Add the assignment model and additive migration, then validate/generate the Prisma client without connecting to or changing a database.
- [x] Implement strict date/interval validation, organization-scoped reads/writes, Function-row locking, atomic transitions, lifecycle history, and the deactivation guard.
- [x] Add explicit API permissions, DTOs, and idempotent permission-source mapping; preserve the Auditor/Reviewer read-only matrix.
- [x] Extend Function detail UI and tests for all current/history and assignment operations.
- [x] Run existing unit tests, builds, lint, Prisma validation, and disposable MySQL integration tests only where safe configuration exists; document blocks and actual results.
- [x] Update traceability, change log, and implementation record; inspect exact diffs and preservation status.

**Acceptance Criteria:**
- FM02-AC-01: When an active same-organization user is assigned, the system shall retain the row/history, including after later user inactivity.
- FM02-AC-02/03: The system shall enforce exactly-one-primary coverage and reject overlapping same-user assignments across designations.
- FM02-AC-04: The system shall accept strict UTC `YYYY-MM-DD` half-open periods, allow future dates, and reject invalid or backdated values.
- FM02-AC-05/06: Primary transition shall be atomic with rollback; separate PRIMARY end shall return 409 for uncovered backups and never cascade.
- FM02-AC-07: Function deactivation shall return 409 while current/future non-cancelled assignments exist.
- FM02-AC-08: Disposable MySQL 8.4 tests shall verify locks, concurrency and rollback when such an environment is available.
- FM02-AC-09/10: Every route shall enforce tenant scope and DB-backed permission; Admin manages, Auditor/Reviewer read only; responses omit email.
- FM02-AC-11: The detail UI shall provide accessible current/history and approved mutations with loading, empty, validation, conflict and permission states.
- FM02-AC-12/13: FM-01 behavior shall regress cleanly apart from the deactivation guard; actual quality-check results and blocks shall be recorded.

## Implementation Notes

## Plan Change Log

## Review Triage Log

- medium / patch — `client/src/app/features/functions/functions-page.ts`: confirmed the add/change form directly invokes `changePrimary()` while a current PRIMARY exists, unlike the row replacement path; require confirmation and test it.
- medium / patch — `server/src/functions/functions.service.ts`: a scheduled replacement-user BACKUP after the finite replacement PRIMARY end was treated as overlapping and cancelled; constrain backup handling to the replacement interval and cover it with a service regression test.
- medium / patch — `server/src/functions/functions.service.ts`: the same-day effective BACKUP rejection sat inside an unreachable branch, so a cutover on the day that BACKUP began cancelled it instead of returning 409; move the check before the scheduled-backup cancellation branch and add regression coverage.
- false — `server/prisma/seed.mjs` and Programme UI/API additions: Programme files were untracked and `seed.mjs` modified in the initial pre-implementation status; they are pre-existing user work, not this FM-02 change. The FM-02 implementation adds only its representative permission to the seed source.

## Design Notes

Reuse the existing Functions module. Serialize writes on the Function row; validate intervals in-transaction. Client role checks control visibility only; server guards enforce authorization. No disposable MySQL 8.4 database is established; do not use `.env` or persistent Compose data.

## Verification

**Commands and actual results:** Prisma validation and client generation passed (Prisma Client 7.10.1; dummy URLs and nonexistent `DOTENV_CONFIG_PATH`, no DB contact). Backend focused `npm.cmd test -- src/functions/functions.service.spec.ts --reporter=dot` passed 14/14. Full backend `npm.cmd test -- --reporter=dot` completed with 60 passed and 2 existing failures (invitation mock missing `referenceSequence.upsert`; organization-user mock expectation omits `referenceCode`). Backend build passed. Lint exited 0 with three existing warnings in audit files. FM-02 client test files passed 6/6; full client suite completed with 7 passed and the existing app-shell title assertion failed. Client build passed with stylesheet budget warnings, including Functions page 5.17 KB against 4 KB. The disposable MySQL 8.4 integration/concurrency suite was not run because no verified disposable database configuration exists; no `.env` or persistent Compose database was used.

**Manual checks:** Migration SQL inspected but not applied; exact diffs/status and unchanged `server/AGENTS.md` inspected. No live DB operation, seed execution, deployment, staging, commit, or push occurred. Repository-wide `git diff --check` reports a pre-existing extra blank line at EOF in the already-modified dashboard file; targeted FM-02 tracked-file whitespace checks passed. No commit was created because the owner explicitly prohibited commits.
