# Software Design Description: FM-02 Function Representative Management

- **Status:** In progress — authorized batch FM-02 implementation
- **Version:** 0.1.1
- **Roadmap:** Phase 1A, Function Management completion window 15–19 December 2026
- **Batch/story:** FM-02 (owner-provided batch name); source stories AUD-FUN-05 and AUD-FUN-06
- **Owner approval:** FM-02 SDD v0.1.1 and FM02-AC-01–13 implementation authorized 15 Dec 2026; see the exact scope and limitations in the decision and approval register.
- **Architecture:** Overall Product Architecture & Engineering Baseline v1.0, Review 3; ADR-AR-01 and ADR-AR-03
- **Related requirements:** Owner FM-02 batch request; Function Management SDD/BMAD Stories v1.1, sections 5.2, 7, 10, 11, 12, 17.2–17.5 and 19
- **Source status note:** The v1.1 source labels its overall implementation baseline “Proposed — approval required”; section 19 separately states several representative technical decisions are approved. This SDD preserves those source-stated decisions. The owner subsequently authorized the exact FM-02 v0.1.1 implementation batch recorded in the approval register; that authorization does not change the source baseline’s status or create acceptance/release approval.

This is the owner-approved FM-02 implementation contract. It authorizes only the implementation scope recorded in the approval register; migration execution, permission-record initialization, acceptance, release, and deployment remain separately gated.

## Purpose and scope

Provide organization-scoped, effective-dated primary and backup representatives for an existing Function. Preserve assignment history when a representative is ended, replaced, or promoted. Add a representative-management experience to the existing Function detail view.

### In scope

- Add a Function representative assignment data model and additive migration.
- List current/effective representatives and assignment history.
- Assign, replace, end, and change the primary representative.
- Validate active same-organization users and organization ownership.
- Add the minimum representative-management permission and its approved role mapping.
- Extend the existing Function detail UI with representative management and history.
- Add unit, database-backed integration, API authorization, frontend, and FM-01 regression tests.

### Explicitly out of scope

- Programme-function mapping, Programme Coverage, audit cycles, occurrence generation, or audit-plan changes.
- Rewriting representatives already snapshotted into a scheduled audit plan. ADR-AR-02 requires later representative changes not to rewrite scheduled plans.
- User/role administration, new organizational roles, custom-role management, or cross-organization membership.
- Changes to Function code allocation, hierarchy rules, or unrelated Function Catalogue behavior.
- A general-purpose authorization audit-event framework, unless the owner selects that option below.
- AI, infrastructure, new dependencies, deployment, or production operations.

## Current-state inspection

- FM-01 provides the Function model and FunctionCodeSequence, authenticated organization-scoped Function APIs, permission declarations, and an Angular Function Catalogue/detail view. The implementation record reports focused tests and builds but still marks browser review and owner acceptance pending.
- No representative assignment model, migration, API, or UI was found in the current repository.
- `Function` and `User` each expose the composite key pattern needed for tenant-aware relations: `@@unique([id, organizationId])`. `User` has `organizationId`, `status`, name, and email; `Function` has `organizationId` and `status`.
- Current Function routes use `functions.view`, `functions.create`, `functions.update`, and `functions.change_status`. Do not copy the older v1.1 proposal’s `functions.read` code: it conflicts with the currently approved FM-01 code `functions.view`.
- `PermissionsGuard` reads database-backed role permissions. The Angular `AuthService` mirrors the approved FM-01 matrix using role names because `/api/auth/me` returns role names. The current permission union does not include representative management.
- `GET /api/organizations/users` returns users scoped by the authenticated organization and requires `users.read`; it can supply the Admin-only candidate picker without adding a user-list endpoint.
- The Nest application uses global `/api`, `ValidationPipe` with whitelist and forbidden unknown properties, and the existing Functions module/controller/service structure.
- The canonical project SDD template is `docs/engineering/templates/sdd-template.md`. No FM-02-specific SDD or implementation authorization entry existed before this proposed document.

## Functional behavior

### Definitions and assignment lifecycle

- Assignment intervals use strict date-only `YYYY-MM-DD` values and half-open periods **[effectiveFrom, effectiveTo)**. Start is inclusive; end is exclusive; a null end is open-ended. Adjacent intervals are valid. `effectiveTo` must be later than `effectiveFrom`.
- Determine the current effective assignment using the UTC calendar date consistently in backend logic and API responses. Do not parse date-only values through local time or timezone offsets. New `effectiveFrom` values may be today or future, but not earlier than the current UTC calendar date; backdated corrections are outside FM-02.
- An assignment is effective on date `D` when it is not cancelled, `effectiveFrom <= D`, and `effectiveTo` is null or `D < effectiveTo`.
- Assignment state is derived from its dates and cancellation metadata; do not store a second mutable status that can drift from the dates.
- A Function may have no assignment set. Whenever one or more representative assignments are effective for a date, exactly one PRIMARY assignment must be effective for that date. BACKUP assignments may overlap one another and the PRIMARY, but no BACKUP may be effective outside PRIMARY coverage.
- The same User cannot hold overlapping assignments of either designation for the same Function, including a PRIMARY/BACKUP overlap.
- New assignments require an ACTIVE Function and an ACTIVE User belonging to the Function’s authenticated organization. No additional UserRole qualification is specified in the approved architecture or source story; do not impose a new role allowlist in this batch.
- Organization identity is taken only from the validated JWT principal. Request bodies must not accept `organizationId`.
- No assignment or historical row is hard-deleted.

### Assignment and history operations

1. **Initial assignment:** the first assignment for a Function must be PRIMARY. A backup cannot create an assignment set without a primary covering its effective period.
2. **Add backup:** permit multiple backups, but each backup’s effective period must be covered by a primary period. Reject overlapping assignments for the same user and Function, regardless of designation.
3. **Change primary:** execute the complete transition in one transaction: lock the owning Function row; validate the replacement User and date; end or cancel any existing/scheduled PRIMARY as appropriate; handle an overlapping BACKUP for the replacement User; create the replacement PRIMARY; validate all affected intervals, duplicate assignments, and primary coverage; then commit. If any check or write fails, roll back every change. Preserve all previous rows.
4. **Handle a replacement User’s BACKUP:** if it is effective before the cutover and overlaps the new PRIMARY, end it at the cutover. If it is not yet effective and overlaps the new PRIMARY, cancel it. A date-only assignment already effective from the current UTC date cannot be ended at that same date without creating a zero-length interval; reject that edge case with HTTP 409 and require a valid later cutover or another replacement User.
5. **End a backup:** set its effective end date and record the actor/time. Do not delete it.
6. **End a primary:** the separate end endpoint must return HTTP 409 if the proposed end would leave any BACKUP assignments effective without a PRIMARY. Use the atomic primary-transition endpoint to replace the PRIMARY. Ending is allowed when no representative assignments remain effective after the end date. Do not cascade-end backups.
7. **Replace or amend assignment details:** preserve the old row and create a replacement row; user, designation, and start date are not silently rewritten on an effective historical assignment. A scheduled assignment may be cancelled and replaced. Record assignment actor/creation time, ending actor/time, and cancellation actor/time on the assignment history row.
8. **Historical view:** show current, scheduled, ended, and cancelled assignments distinctly. If a User later becomes inactive, preserve the assignment and history without automatic deletion or rewriting. Inactive users cannot be selected for new assignments. Future User-management work must handle deactivation conflicts.

### Function status interaction

Inactive Functions cannot be selected for new representative assignments. Function deactivation is blocked with HTTP 409 while any current or future non-cancelled representative assignment exists. Representatives must be explicitly ended or cancelled first; never cascade-end them. This FM-02 batch includes the required guard in the existing FM-01 status operation.

## Data and security design

### Proposed model

Add `FunctionRepresentativeAssignment` with:

| Field | Proposed meaning |
|---|---|
| `id` | Cuid primary key, following existing schema convention |
| `organizationId` | Tenant key, required |
| `functionId` | Function in the same organization |
| `userId` | Representative User in the same organization |
| `assignmentType` | Enum `PRIMARY` or `BACKUP` |
| `effectiveFrom` | Required MySQL `DATE`; inclusive; cannot be before the current UTC calendar date |
| `effectiveTo` | Nullable MySQL `DATE`; exclusive; when set, later than `effectiveFrom` |
| `createdAt`, `createdByUserId` | Assignment provenance |
| `updatedAt` | Last lifecycle update timestamp |
| `endedAt`, `endedByUserId` | Nullable actor/time for an explicit end operation |
| `cancelledAt`, `cancelledByUserId` | Nullable actor/time for cancellation of a future assignment |

Do not add a redundant stored status. Derive scheduled/current/ended/cancelled for responses from dates and cancellation metadata. Use restrictive referential actions to preserve assignments when a Function or User is referenced.

Add tenant-aware composite foreign keys from `[functionId, organizationId]` to Function `[id, organizationId]` and `[userId, organizationId]` to User `[id, organizationId]`. Apply the same organization boundary to actor relations. Add indexes supporting organization/function/date and organization/user/date history queries. Add a database check that `effectiveTo` is null or greater than `effectiveFrom` using the supported MySQL 8.4 migration convention.

Database constraints can enforce tenant references and valid single-row date ranges. MySQL does not provide an exclusion constraint for overlapping date intervals. Enforce overlap, same-user duplicate, Function deactivation, and exactly-one-primary rules in Prisma interactive transactions that lock the owning Function row (`SELECT … FOR UPDATE`), check all affected intervals, and write related rows atomically. For a primary transition, all of the following are one transaction: lock Function; validate active same-organization replacement User and date range; end the existing PRIMARY at cutover (or cancel a not-yet-effective scheduled PRIMARY); end an overlapping effective BACKUP for the replacement User at cutover or cancel its not-yet-effective scheduled BACKUP; create the replacement PRIMARY; validate exactly-one-primary coverage, duplicate assignments, Function/User eligibility, and every affected interval; commit. If any validation or write fails, roll back all transition changes. The separate primary-ending endpoint must return HTTP 409 when any BACKUP would remain effective without a PRIMARY. Confirm lock behavior using the existing MariaDB adapter and the actual MySQL 8.4 integration-test environment; unit mocks are insufficient evidence of concurrency safety.

The v1.1 source specifically records half-open ranges, non-overlapping PRIMARY periods, overlapping BACKUP periods, same-user/function/type duplicate prevention, Function-row locking, Organization Admin-only initial grant of `functions.assign_representatives`, and organization-aware relations as approved technical decisions. The owner has now approved the stricter exactly-one-PRIMARY coverage invariant and no-overlap rule across either designation for the same User/Function.

### Permissions

| Operation | Permission | Proposed roles |
|---|---|---|
| List current/history representatives | Existing `functions.view` | Organization Admin, Auditor, Reviewer, matching the approved FM-01 read-only matrix |
| Assign, replace, end, cancel, or change primary | Existing source decision `functions.assign_representatives` | Organization Admin only |

Use the database-backed NestJS `PermissionsGuard` on every route. Do not implement controller/service role-name checks. Add the new permission to the permission seed source idempotently, but **do not execute the seed**. Any permission-record/role-mapping database initialization requires its separate explicit authorization. Update the Angular permission mirror only to control visibility; backend enforcement remains authoritative.

Representative read responses should include assignment ID, user ID/name/status, designation, dates, and derived lifecycle state; never include email. The Admin-only assignment picker can use the existing `users.read`-protected organization user list.

## Proposed API contract

All paths below include the current global `/api` prefix. All routes require JWT authentication. Function and assignment lookups are scoped to `request.user.organizationId`; foreign or missing resources return the same not-found response.

| Method and path | Permission | Contract |
|---|---|---|
| `GET /api/functions/:functionId/representatives` | `functions.view` | Current/effective assignments using the current UTC calendar date; response includes Function ID and assignment/user summary, without email. |
| `GET /api/functions/:functionId/representatives/history` | `functions.view` | All assignment rows, including ended/cancelled rows; optional `from` and `to` ISO date filters. |
| `POST /api/functions/:functionId/representatives` | `functions.assign_representatives` | Body: `{ userId, assignmentType, effectiveFrom, effectiveTo? }`; never accepts organization ID. Creates an initial PRIMARY or a valid BACKUP. |
| `PUT /api/functions/:functionId/representatives/primary` | `functions.assign_representatives` | Body: `{ userId, effectiveFrom }`; performs the full atomic primary transition described below. |
| `PATCH /api/functions/:functionId/representatives/:assignmentId/end` | `functions.assign_representatives` | Body: `{ effectiveTo }`; records actor/time and retains the row. Returns 409 if ending a PRIMARY leaves any BACKUP effective without PRIMARY coverage. |
| `POST /api/functions/:functionId/representatives/:assignmentId/replace` | `functions.assign_representatives` | Body: `{ userId, effectiveFrom, effectiveTo? }`; replaces the referenced assignment in one transaction. Replacing a PRIMARY uses the same atomic transition rules as `PUT …/primary`. |
| `POST /api/functions/:functionId/representatives/:assignmentId/cancel` | `functions.assign_representatives` | No body; only a not-yet-effective assignment (`effectiveFrom` after the current UTC date) can be cancelled; retain the row and record actor/time. |

Requests accept only strict `YYYY-MM-DD` date-only strings; reject timestamps, offsets, malformed/impossible dates, past `effectiveFrom` or `effectiveTo`, reversed/zero-length ranges, invalid designation, inactive/foreign users, inactive/foreign Functions, overlapping same-user assignments of either designation, uncovered backup periods, and any write that would leave an effective assignment set without exactly one PRIMARY. A future assignment can be cancelled only before its effective date. No backdated correction is supported. Use the UTC calendar date consistently for these checks. Proposed status behavior: 400 for invalid input, 403 for missing permission, 404 for foreign/missing resources, and 409 for temporal or lifecycle conflicts. Preserve the current raw JSON response convention; do not introduce a new API envelope.

### Atomic primary transition contract

`PUT /api/functions/:functionId/representatives/primary` is the canonical operation for changing a PRIMARY. Any replacement route for a PRIMARY must delegate to this same transaction logic. It locks the organization-scoped Function row, then in one transaction:

1. Confirms the Function is ACTIVE and has exactly one PRIMARY covering the transition boundary (otherwise the caller must use initial assignment or resolve the conflicting schedule).
2. Validates that the replacement User is ACTIVE and belongs to the authenticated organization, the date is valid and not backdated, and all affected assignment periods can remain valid.
3. Ends the existing PRIMARY at `effectiveFrom`. If that PRIMARY is a not-yet-effective scheduled row at the same future cutover, cancels it instead so no zero-length row is written. If an already-effective PRIMARY began on the same UTC date as the requested cutover and cannot be ended without a zero-length period, returns 409 and writes nothing.
4. If the replacement User has a BACKUP effective before cutover and overlapping the new PRIMARY, ends that BACKUP at cutover. If the overlapping BACKUP is scheduled and not yet effective, cancels it. If a same-day effective BACKUP cannot be ended without a zero-length interval, returns 409 and writes nothing.
5. Creates the replacement PRIMARY beginning at `effectiveFrom`.
6. Rechecks exactly-one-primary coverage, same-user overlap across both designations, backup coverage, Function/User eligibility, and all affected date ranges.
7. Commits only after every check succeeds. Any failure rolls back the old-primary end/cancellation, backup end/cancellation, and new-primary insert together.

The separate `PATCH …/:assignmentId/end` route never performs a primary replacement. It returns 409 if an effective BACKUP would remain after the PRIMARY’s end date without a PRIMARY. The caller must use the atomic transition route, or explicitly end the backups first and then end the PRIMARY.

## Frontend design

Extend the Function detail view in `client/src/app/features/functions/` with a Representatives section. Reuse the existing global tokens, typography, page layout, form patterns, status/notice components, and responsive breakpoints. Do not redesign other pages.

- All three existing roles see representative names, designation, and effective dates through the read-only view.
- Only users whose cached profile permits `functions.assign_representatives` see assignment controls. Auditor and Reviewer remain view-only.
- Organization Admin selects from active same-organization users via the existing organization-user service. Show inactive users as unavailable rather than allowing submission.
- Support adding PRIMARY/BACKUP, changing the primary, replacing/ending/cancelling assignments, and switching between current and historical views.
- Provide loading, empty, success, conflict, permission-denied, and validation states. Use accessible labels, focus behavior, keyboard controls, and responsive layout.
- Confirmation is required for ending/replacing the current primary. Never cascade changes to other representatives.

## Acceptance criteria

| ID | Acceptance criterion | Source mapping |
|---|---|---|
| FM02-AC-01 | An ACTIVE user in the authenticated organization can be assigned to an ACTIVE Function; inactive or foreign users/Functions are rejected without disclosing foreign-resource existence. If an assigned User later becomes inactive, preserve the assignment row and history without automatic deletion or rewriting. | AUD-FUN v1.1 AC-08, AC-24; owner decision 7 |
| FM02-AC-02 | The first assignment is PRIMARY; for every date with one or more effective representative assignments there is exactly one effective PRIMARY. Backups cannot be effective outside PRIMARY coverage; an empty set has no PRIMARY. | Owner FM-02 decision 1; extends AUD-FUN v1.1 AC-09 |
| FM02-AC-03 | Multiple backups may overlap each other and the primary, but one User cannot have overlapping PRIMARY/BACKUP assignments for the same Function. | Owner FM-02 decision 2; extends AUD-FUN v1.1 AC-10 |
| FM02-AC-04 | Strict `YYYY-MM-DD` values use half-open intervals and UTC calendar calculations. Invalid/reversed/zero-length ranges and past starts are rejected; future starts are allowed and can be cancelled only before becoming effective. | Owner FM-02 decisions 4–5; AUD-FUN v1.1 §17.2 |
| FM02-AC-05 | Primary change executes the complete lock, validate, end/cancel, backup handling, create, revalidate, commit sequence atomically. Any failure rolls back every related change. Assignment creation, ending, and cancellation preserve the previous row and record the applicable actor/time metadata. | Owner FM-02 API correction and decision 6; AUD-FUN v1.1 §§10, 17.3 |
| FM02-AC-06 | The separate PRIMARY-ending endpoint returns 409 if effective backups would remain without PRIMARY coverage. It never cascades; ending all assignments requires explicit backup ends followed by PRIMARY end. | Owner FM-02 API correction and decisions 1, 3 |
| FM02-AC-07 | Function deactivation returns 409 while current/future non-cancelled assignments exist; explicit end/cancel is required and no cascade occurs. | Owner FM-02 decision 3 |
| FM02-AC-08 | Concurrent conflicting writes cannot both succeed; MySQL integration tests prove Function-row locking and transaction rollback behavior. | AUD-FUN v1.1 §§10, 17.3 |
| FM02-AC-09 | Every read/mutation is organization-scoped; client-supplied organization IDs are rejected; direct API tests prove cross-organization isolation. | AR-01, ADR-AR-03, AUD-FUN v1.1 AC-24 |
| FM02-AC-10 | Every route enforces its permission. Organization Admin can manage; Auditor and Reviewer can view but receive 403 for every mutation, including direct API calls. General representative responses do not expose email. | Owner FM-02 decision 8; RBAC-01, FM-01 matrix, AUD-FUN v1.1 AC-25 |
| FM02-AC-11 | Function detail UI supports representative assignment, primary/backup changes, ending/replacement/cancellation, current/history views, and loading/empty/error/validation states with keyboard and screen-reader access. | Owner FM-02 request |
| FM02-AC-12 | Existing FM-01 create/list/detail/update/status, organization isolation, and `FunctionCodeSequence` behavior are unchanged except the approved 409 deactivation guard for current/future assignments; regression checks pass. | FM-01 approved scope/record; owner FM-02 decision 3 |
| FM02-AC-13 | Prisma validation, supported client generation, backend/frontend builds, unit/API tests, disposable MySQL 8.4 integration tests, lint, and relevant security/negative tests are reported with actual results. | Project SDD/IDLC quality gates |

## Verification plan

- **Unit:** strict date-only/UTC parsing, half-open interval overlap, primary coverage, cross-designation duplicate rules, transition planning, end/cancel eligibility, and derived lifecycle state.
- **Database integration (MySQL 8.4 disposable database):** composite tenant foreign keys, range check, organization isolation, initial assignment, multiple backups, atomic primary transition including an overlapping replacement-user BACKUP, rollback after each injected failure point, primary-end 409, Function deactivation 409, Function-row lock behavior, and concurrent conflicting requests.
- **API:** route permission metadata, DTO whitelist, 400/403/404/409 behavior, no tenant-ID trust, inactive/foreign User and Function rejection, and Admin/Auditor/Reviewer positive/negative matrix.
- **Frontend:** user picker eligibility, permission-aware controls, primary and backup flows, history, error/conflict handling, responsive/accessibility behavior, and no mutation controls for Auditor/Reviewer.
- **Regression:** existing server Function service/controller tests and client Function service/component tests.
- **Build/static checks:** backend and frontend builds and existing lint scripts. Do not install dependencies.
- **Migration:** review additive SQL, run validation/rehearsal on a disposable representative database only after design approval. Applying to the development/production database is a separate authorization.
- **Acceptance:** owner reviews actual evidence against FM02-AC-01–13. No criterion is marked Tested or Accepted until evidence is recorded.

## Proposed implementation files and dependencies

This is the expected bounded implementation inventory after approval; confirm exact target contents/diffs again immediately before implementation because the working tree contains substantial pre-existing modifications and untracked files.

| Path | Purpose | Dependency |
|---|---|---|
| `server/prisma/schema.prisma` | Add assignment enum/model and relations; preserve existing Function/User fields and relations. | Approved logical model |
| `server/prisma/migrations/<timestamp>_add_function_representative_assignments/migration.sql` | New additive table, tenant foreign keys, indexes, and valid-range constraint; never edit old migrations. | Approved schema and migration review; execution separately authorized |
| `server/prisma/seed.mjs` | Add `functions.assign_representatives` permission and Organization Admin mapping idempotently; preserve all existing grants. | Approved permission code/mapping; seed execution separately authorized |
| `server/src/functions/functions.controller.ts` | Add explicit permission-protected representative routes. | Approved API/RBAC contract |
| `server/src/functions/functions.service.ts` | Add organization-scoped transactional assignment, interval, history, and primary-transition logic; apply the approved Function-deactivation rule. | Approved lifecycle rules/schema |
| `server/src/functions/dto/create-function-representative-assignment.dto.ts` | Validate assignment user, designation, and date range. | Approved API contract |
| `server/src/functions/dto/change-function-primary.dto.ts` | Validate primary transition user and cutover date. | Approved API contract |
| `server/src/functions/dto/end-function-representative-assignment.dto.ts` | Validate assignment end date. | Approved API contract |
| `server/src/functions/dto/replace-function-representative-assignment.dto.ts` | Validate replacement user and effective period. | Approved API contract |
| `server/src/functions/dto/list-function-representatives-history.dto.ts` | Validate optional history date filters. | Approved API contract |
| `server/src/functions/functions.controller.spec.ts` | Permission metadata and API contract tests. | Routes and RBAC |
| `server/src/functions/functions.service.spec.ts` | Unit/service validation and transaction tests. | Service behavior |
| `server/test/functions-representatives.e2e-spec.ts` | Database-backed MySQL integration/concurrency/API authorization tests using the existing E2E configuration. | Disposable DB fixture/config confirmed; no production DB |
| `client/src/app/core/services/functions.service.ts` and `functions.service.spec.ts` | Representative types/endpoints and service tests. | Approved API contract |
| `client/src/app/core/services/auth.service.ts` | Add the approved permission to the client-side permission type/mirror. | Approved permission mapping |
| `client/src/app/features/functions/functions-page.ts`, `.html`, `.scss` | Function detail representative workflows and responsive states. | Service contract and permission mirror |
| `client/src/app/features/functions/functions-page.spec.ts` | Representative UI permission, validation, history, and interaction tests. | Approved UI contract |
| `docs/product/functional-requirements/function-management/FM-02-function-representative-management-SDD.md` | Owner-approved SDD v0.1.1; track implementation and verification status without changing requirements/version. | Recorded owner authorization |
| `docs/approvals/decision-and-approval-register.md` | Record exact batch/story version, scope, criteria, and material decisions after approval. | Owner approval |
| `docs/traceability/requirements-to-stories-tests-matrix.md` | Map FM-02 and AUD-FUN-05/06 to implementation and actual test evidence. | Implementation/test results |
| `docs/approvals/change-log.md` | Record implementation and verification change after completion. | Actual changed-file inventory |
| `docs/product/functional-requirements/function-management/FM-02-implementation-record.md` | Record per-criterion implementation, test, migration, review, and acceptance evidence. | Implementation evidence |

No new dependency or infrastructure change is proposed. The migration, permission seed execution, database record changes, and any Git/release operation are not included in this implementation authorization; each requires its applicable separate approval.

## Risks, dependencies, and rollback

- Primary coverage across multiple date intervals and concurrent edits is a cross-row invariant; mock-only tests cannot establish it.
- If an assigned User later becomes inactive, its row and history remain. This batch does not add User deactivation APIs; future user-management work must address conflicts with current/future assignments.
- The owner-approved Function-deactivation block changes FM-01 behavior. Implementation must update the existing status service and UI conflict handling without changing unrelated FM-01 rules.
- The new permission source can be updated without running the seed; the database permission record and mapping remain unavailable until a separate initialization operation is approved and verified.
- Adding an assignment table is additive and requires no data backfill. Before applying any migration, preserve the existing database and rehearse against a disposable representative copy. Do not roll back by dropping a populated assignment table; after data exists, use a reviewed forward repair unless the owner approves a data-preserving recovery plan.
- The Phase 1A Function Management window is 15–19 December 2026. Approval latency, migration rehearsal, integration concurrency tests, and browser verification may put this target at risk; do not relax scope or quality gates to meet the date.

## Owner decisions resolved in v0.1.1

The owner approved the following decisions for the FM-02 design. They are incorporated in the behavior, schema, API, and acceptance criteria above. They do not by themselves authorize implementation.

| # | Resolved decision |
|---|---|
| 1 | Exactly one PRIMARY is effective whenever at least one representative assignment is effective; BACKUP periods must be covered by PRIMARY periods. |
| 2 | The same User cannot hold overlapping PRIMARY and BACKUP assignments for the same Function. |
| 3 | Function deactivation returns HTTP 409 while current/future non-cancelled assignments exist; assignments must be ended/cancelled explicitly and are never cascade-ended. |
| 4 | Accept strict date-only `YYYY-MM-DD`; use the UTC calendar date consistently and avoid timezone conversion. |
| 5 | Future-dated assignments are allowed and may be cancelled before they become effective. Backdated corrections are outside FM-02. |
| 6 | Preserve row-based effective history and record assignment actor/creation time, ending actor/time, and cancellation actor/time. Do not add a general-purpose audit-event framework. |
| 7 | If a User later becomes inactive, preserve the assignment/history without automatic deletion or rewriting; inactive Users cannot be selected for new assignments. Future user-management work must address deactivation conflicts. |
| 8 | Use `functions.view` for reads and `functions.assign_representatives` for mutations; grant the latter only to Organization Admin. Auditor and Reviewer remain read-only. Do not expose email in general representative responses. |

## Traceability and readiness

| Requirement/source | Story | Design/API | Code | Test/acceptance |
|---|---|---|---|---|
| Architecture Baseline Review 3; ADR-AR-03 | AUD-FUN-05 / FM-02 | Implemented to v0.1.1; verification pending | Implemented; verification partial | Unit/API checks partial; MySQL 8.4 rollback/concurrency evidence blocked; owner acceptance pending |
| Function Management SDD v1.1, AC-08–11 and AC-24–25 | AUD-FUN-05 / AUD-FUN-06 | Implemented permission, tenant, and API contract | Implemented; verification partial | Unit/client suites include unrelated failures; DB integration was not run; see implementation record |
| Owner FM-02 batch request | FM-02 | Owner-approved requirements and acceptance criteria | Implemented; SDD remains v0.1.1 | Approved for implementation; owner acceptance and release pending |

**Readiness:** Owner decisions 1–8 and the atomic transition correction are incorporated. The approved FM-02 v0.1.1 implementation is in progress with code and focused checks recorded in the implementation record. Database-backed concurrency/rollback verification and owner acceptance remain pending. Migration application, permission-record initialization, and release remain separately gated.
