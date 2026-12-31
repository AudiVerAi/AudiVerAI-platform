# FM-01 Function Catalogue implementation record

**Authorization:** Explicit owner authorization for FM-01, 14 Dec 2026. See the decision and approval register.
**Scope:** Function list/create/detail/update/status endpoints and UI; search/status/hierarchy filters; four approved permissions and role mapping source; organization isolation; function hierarchy rules; atomic code allocation using `FunctionCodeSequence`; focused tests.
**Excluded:** Schema changes, migrations, database operations, seed execution, representatives, programme mapping, cycles/occurrences, and all other FM-01 exclusions.
**Status:** Implementation and static design review complete. Git checkpointing and in-browser responsive review remain pending; acceptance and release are not claimed.

## Implementation references

- Backend: `server/src/functions/` and module registration in `server/src/app.module.ts`.
- Permission definitions and source mappings: `server/prisma/seed.mjs`. The full seed script was not executed. A later, separately authorized narrow transaction created/verified the four functions.* permission records and six approved role mappings; a read-only query verified the Organization Admin, Auditor, and Reviewer matrix. This does not constitute browser/login verification.
- Frontend: `client/src/app/core/services/functions.service.ts`, `client/src/app/features/functions/`, `client/src/app/core/guards/functions-permission.guard.ts`, route registration, sidebar, and role-aware permission checks in the auth service.
- Organization identity comes from JWT-authenticated request context. Function queries are scoped by that organization.
- Function codes use MySQL atomic `LAST_INSERT_ID` with the organization-keyed `FunctionCodeSequence`; the global `ReferenceSequence` helper is unchanged.
- The existing `/auth/me` response supplies role names, not permission codes. Frontend visibility mirrors the owner-approved role mapping; backend permission checks remain authoritative. If role mappings change later, update the frontend mirror with approval.

## Verification evidence

| Check | Result |
|---|---|
| Backend focused tests | 10 passed; command: `npm.cmd test -- --run src/functions` |
| Backend full test suite | 55 passed, 2 failed in existing Organizations/Invitations tests. `organizations.service.spec.ts` expects a query without `referenceCode`; `invitations.service.spec.ts` mock omits `referenceSequence` required by the existing reference-code helper. Neither failure is in the new Function tests. |
| Frontend focused tests | 3 passed; command: `npm.cmd test -- --watch=false --include=src/app/core/services/functions.service.spec.ts` |
| Frontend full test suite | 4 passed, 1 failed. Existing `src/app/app.spec.ts` expects a rendered `h1` containing “Hello, client”; the current application shell renders no such heading. |
| Backend build | Passed; command: `npm.cmd run build`. An earlier run caught a missing type import, which was fixed before this successful run. |
| Frontend build | Passed; command: `npm.cmd run build`. Component stylesheet budget warnings: Dashboard 4.62 kB, Programmes 4.55 kB, Organization 4.20 kB, and Function Catalogue 4.21 kB against a 4.00 kB warning budget. |
| Backend lint | Exit 0; three warnings in existing audit DTO/controller/service files; no Function-file warnings. |
| Frontend lint | Not available: `client/package.json` has no `lint` script. |
| Prisma schema/migration/database/seed | Not run; prohibited by authorization conditions |

## Design system and UX review

- Reused the global Inter/system font, brand navy and azure, background/surface/text/border/state tokens, radius tokens, and global `:focus-visible` rule in `client/src/styles.scss`.
- Matched Organization Management page proportions and button/form/table patterns. Success and error surface colors reuse the existing Organization Management values. Function styles are component-scoped.
- Responsive rules cover 760px and 500px breakpoints; tables scroll horizontally on narrow screens. Search/filter controls stack on narrow screens.
- Added visible required-field feedback, loading/success/error states, disabled submit/status controls, inline status confirmation, table headings and labels for assistive technology. No motion animation is used; no dark theme is defined in the global style sheet.
- Review was source-level only. No browser or viewport screenshot verification was available in this execution, so rendered desktop/tablet/mobile appearance remains unverified. The Function stylesheet also emits a component-style budget warning in the latest build.

## Remaining steps

- Obtain separate authorization before executing the permission seed; until then API access depends on the corresponding permission records and mappings already existing in the database.
- Git checkpointing is not complete. The branch is `main` tracking `origin/main`, with no staged changes and substantial pre-existing tracked and untracked work. The Function implementation touches an existing untracked sidebar file and depends on pre-existing untracked AUD-FUN-01 schema/migration/generated-code work; committing a complete buildable checkpoint would include user work outside this implementation. Owner decision is required before staging or pushing any such overlap.
- Run a browser-based responsive review when an approved browser test route/environment is available, and evaluate reducing the new Function stylesheet below the current component-style budget warning without reducing the required interaction states.
- Review and accept the FM-01 implementation separately. No release or deployment is claimed.
