# FM-02 implementation record

**Requirement:** FM-02 Function Representative Management SDD v0.1.1, FM02-AC-01–13  
**Authorization:** Approved 15 Dec 2026; exact scope and limitations in `docs/approvals/decision-and-approval-register.md`.  
**Status:** Implemented; verification is partial and owner acceptance is pending. This record is not release approval.

## Implemented scope

- Added the additive `FunctionRepresentativeAssignment` Prisma model and prepared (not applied) MySQL migration with tenant-aware Function, User, and actor relations, date-range check, and history indexes.
- Added `functions.assign_representatives` to the idempotent seed source and Organization Admin permission mapping. The seed was not executed.
- Added explicit `functions.view` and `functions.assign_representatives` routes, DTOs, organization-scoped reads/writes, strict date-only validation, Function-row transaction locks, lifecycle history, transition/end/cancel/replace operations, and a Function deactivation guard.
- Added the Function detail representative section, current/history view, active-user picker, and Admin-only mutation controls. The API response user projection omits email.
- Added backend unit/controller tests, client service/page permission and confirmation tests, and an opt-in MySQL 8.4 integration suite guarded by explicit disposable-database settings. Initial integration verification was pending; see the authorized follow-up below.

## Verification evidence

Commands and results are to be recorded after they are run. No criterion is marked Tested or Accepted without the corresponding evidence.

| Check | Result |
|---|---|
| Prisma validation | Passed: `npm.cmd exec prisma validate -- --schema prisma/schema.prisma`; a dummy validation URL and nonexistent `DOTENV_CONFIG_PATH` were supplied so `.env` was not loaded and no database was contacted. |
| Prisma client generation | Passed: `npm.cmd exec prisma generate -- --schema prisma/schema.prisma`; generated Prisma Client 7.10.1. |
| Server focused service test | `npm.cmd test -- src/functions/functions.service.spec.ts --reporter=dot` passed: 1 file / 14 tests, including finite PRIMARY interval backup preservation and same-day effective BACKUP rejection. |
| Server unit tests | `npm.cmd test -- --reporter=dot` completed with 8 files / 60 tests passing and 2 existing failures: the invitation service mock lacks `referenceSequence.upsert`, and an organization users query expectation omits existing `referenceCode`. FM-02 unit/controller files passed. |
| Server build | Passed: `npm.cmd run build`. |
| Server lint | Passed exit status with 3 warnings in unrelated audit files (`no-control-regex`, two unused imports). |
| Client FM-02 tests | `npm.cmd test -- --watch=false --include src/app/features/functions/functions-page.spec.ts --include src/app/core/services/functions.service.spec.ts` passed: 2 files / 6 tests, including confirmation accept/decline. |
| Client full suite | `npm.cmd test -- --watch=false` completed with 3 files / 7 tests passing and 1 existing app shell test failure: `src/app/app.spec.ts` expects an `<h1>` but the rendered page has none. |
| Client build | Passed: `npm.cmd run build`; stylesheet budget warnings for programmes, dashboard, organization, and Functions page. |
| Diff whitespace check | Targeted tracked FM-02 files passed `git diff --check`. Repository-wide `git diff --check` exits 2 on a pre-existing extra blank line at EOF in the already-modified `client/src/app/features/dashboard/dashboard.ts`; that unrelated file was preserved. |
| MySQL 8.4 integration/concurrency | Initial implementation verification was pending. See the authorized MySQL defect-correction follow-up below. |
| Migration application / seed execution | Initial implementation verification was pending; later authorized disposable-database migration status is recorded below. No seed execution is authorized by that follow-up. |

## Authorized MySQL defect-correction follow-up — 16 Dec 2026

- **Correction:** The MySQL 8.4 row-lock query now quotes the physical `Function` table identifier. The Prisma model has no `@@map`; the schema and applied migration both define table `Function` and column `organizationId`. No schema, migration, API, or business-rule changes were made. Review of all raw SQL in `FunctionsService` found no other reserved table or column identifiers; the remaining raw queries use `FunctionCodeSequence` and `nextValue`.
- **Focused service tests:** `npm.cmd test -- src/functions/functions.service.spec.ts --reporter=dot` passed: 1 file, 14 tests.
- **MySQL E2E:** `npm.cmd run test:e2e -- test/functions-representatives.e2e-spec.ts` passed: 1 file, 6 tests against MySQL 8.4.13 database `audiverai_fm02_test`. The test process used the same disposable URL for `DATABASE_URL` and `FM02_TEST_DATABASE_URL`, `FM02_MYSQL_DISPOSABLE=1`, and a nonexistent `DOTENV_CONFIG_PATH`; credentials were not written to files or output.
- **Assertions strengthened:** primary-first and same-user overlap now assert their specific conflict messages and persisted state; lost-primary-coverage and same-day BACKUP tests assert intended conflict messages and unchanged rows; successful PRIMARY transition checks prior PRIMARY and overlapping BACKUP end metadata plus the new PRIMARY; injected final-validation failure confirms both prior rows and lifecycle metadata remain unchanged after rollback; concurrent conflicting BACKUP requests assert exactly one success and one rejection, exactly one persisted BACKUP, and PRIMARY coverage at its effective start.
- **Concurrency limitation:** The existing scenario remains concurrent conflicting BACKUP assignments. It does not exercise concurrent PRIMARY assignments; that remains a separate verification gap.
- **Database checks:** Read-only checks before and after E2E confirmed database identity `audiverai_fm02_test`, MySQL 8.4.13, 9/9 applied migrations, and zero remaining test fixture rows. The dedicated account was denied access to development database `audiverai`. The existing nine migrations were applied earlier under separate owner authorization; no new migration or seed was run during this correction.
- **Acceptance limitation:** These focused results do not constitute overall FM-02 acceptance. Permission enforcement, Function deactivation, and criteria outside this six-case database suite still need their own verification evidence.

## Initial acceptance status (historical; database verification superseded above)

FM02-AC-01–13 remain pending verification and owner acceptance. Prisma validation/client generation, builds, and focused tests ran as recorded above; the full suites contain the listed unrelated failures/warnings. In particular, MySQL lock/concurrency behavior has not been demonstrated in a database-backed test. Migration is prepared only and remains unapplied.
