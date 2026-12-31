# AudiVerAI User Management — Batch 3 SDD and Approval Proposal

> **Status: Proposed — Pending Owner Approval**  
> This document defines candidate requirements and a proposed design for review. It does not approve requirements, implementation, API or RBAC changes, schema changes, migration execution, acceptance, or release. Every proposed requirement below remains **Pending Owner Approval**.

## Document control

| Field | Value |
|---|---|
| Proposed document ID | UM-B3-SDD-PROPOSAL |
| Version | 0.1 |
| Status | Proposed — Pending Owner Approval |
| Owner | Project Owner |
| Source | Owner request to prepare a User Management Batch 3 SDD and approval proposal; read-only repository inspection on 16 Dec 2026 |
| Roadmap | Phase 1A Core MVP; organization management and existing RBAC foundation. Current plan labels this capability existing with partial verification; roadmap inclusion is not implementation approval. |
| Related requirements/stories | No approved User Management functional requirement or story was found. UM-B3-Pxx identifiers in this document are proposal-only and are not approved story IDs. |
| Approval record | None. The decision and approval register has no User Management Batch 3 approval. |
| Architecture references | Architecture Baseline v1.0; ADR-AR-01; ADR-AR-08; RBAC Specification v1.0 and RBAC-02 |
| Related implementation records | FM-01 implementation record; FM-02 SDD v0.1.1 and implementation record |

## 1. Purpose and outcome

**Pending Owner Approval — Proposed objective:** provide organization administrators with appropriately scoped ways to find and inspect organization members, manage approved organizational role assignments, and manage a member's active access while preserving identity, assignments, and history.

This proposal starts from the existing organization user list, invitation/onboarding flows, authentication, and permission checks. It treats role management, member status changes, audit history, search/filter/pagination, and profile editing as separate candidates whose necessity and scope require owner decisions. The assessment matrix in §3 records what exists and what appears incomplete; a gap alone does not establish a product requirement.

## 2. Boundaries

### In scope for consideration

The following candidate capabilities are proposed for owner selection, each still **Pending Owner Approval**:

- Reuse and, if selected, extend the organization-scoped member list and authenticated user's existing profile response.
- Add member detail, role assignment management, deactivation/reactivation, and a user lifecycle/authorization history view only if the owner approves their requirements and gates in this document.
- Preserve the existing registration, invitation, acceptance, login, refresh, logout, and RBAC foundations.
- Preserve one organization per Phase 1 workspace and one owning organization per user.

### Explicitly excluded or deferred

- Global users, multi-organization memberships, cross-organization access, external collaboration, or a second User model.
- New roles, including Findings Reviewer, or treating Employee as a role.
- Global roles for Function Representatives, Auditees/Process Owners, Lead Auditors, or other resource assignments. These remain resource-level identities/assignments under their applicable feature rules.
- Changes to the FM-01 Function permission mapping or Function Representative lifecycle rules under FM-02.
- Changes to audit visibility, programme scope, audit approvals, separation of duties, or Reviewer authority through User Management.
- Email delivery, invitation delivery retries, or notification infrastructure. The current UI states email delivery is not configured; this proposal does not make it part of the batch.
- MFA, OIDC/OAuth, identity-provider selection, password reset/change, account recovery, or changes to credential policy. These require their own security/architecture design and approval.
- Self-service profile editing, email change, organization editing, bulk import, bulk actions, hard deletion, user merge, custom organization roles, and role-permission administration. These are deferred pending explicit need and separate decisions.
- Implementing every gap listed in the assessment matrix. Only owner-selected requirements may become approved scope.

## 3. Existing functionality reuse and gap matrix

Assessment is based on source/schema inspection, not runtime acceptance. "Potential gap" means not found in the inspected implementation; it does not establish a product requirement.

| Area | Existing implementation and location | Existing API/UI/database support | Assessment against proposed outcome | Decision |
|---|---|---|---|---|
| User listing | `OrganizationsController.listOrganizationUsers`; `OrganizationsService.listOrganizationUsers` | `GET /organizations/users`, `users.read`, organization-scoped Prisma query; Organization Management page renders members and roles | Basic list exists; no user detail route; no search/filter/page contract was found. Required list capabilities are not approved. | Reuse. Any extension is **Pending Owner Approval**. |
| User details | `AuthController.me` and `AuthService.getProfile` | `GET /auth/me` returns current user's identity, status, organization and role names; no member detail page/API found | Self profile only; no administrator-facing detail. Whether detail is needed is open. | Reuse self-profile. Member detail candidate is **Pending Owner Approval**. |
| User creation | `AuthService.register` | Public registration creates an organization and its initial Organization Admin; invitation acceptance creates an organization-scoped user | No general administrator-created user route found. Do not duplicate registration or invitation acceptance. Whether direct creation is needed is open. | Reuse existing flows; direct creation deferred. |
| Invitations/onboarding | `InvitationsController`, `InvitationsService`, invitation DTOs | Create/list/revoke and accept APIs; invitation stores organization and role, hashes token, expires/revokes; accepting creates user and role mapping. UI supports invitations and states email delivery is not configured. Invitation creation currently accepts Auditor or Reviewer. | Functional invitation foundation exists; email delivery is absent. Role eligibility and delivery expectations are not expanded here. | Reuse. No email-delivery requirement proposed. |
| User profile management | `AuthService.getProfile`; Angular `AuthService` | Read-only current-user profile in service; no profile editing route/page found | Read support exists; edits are not evidenced. Name/email edit requirements are not established. | Reuse read path. Editing deferred pending need and security/privacy review. |
| Role assignment | `UserRole`, `Role`, `RolePermission`; invitation acceptance assigns invited role | Role names and assignments are returned by user list/profile; no role editing endpoint/UI found | Initial role assignment exists during onboarding; later assignment/revocation management is not evidenced. Allowed actors/roles and mapping changes are unresolved. | Candidate extension is **Pending Owner Approval** and requires separate RBAC approval. |
| Permission enforcement | `JwtAuthGuard`, `JwtStrategy`, `PermissionsGuard`, permission decorator | Backend derives user/org from validated token and loads permission codes via roles. Current user endpoints use `users.read`; invitation mutations use `users.invite`. | Authoritative backend foundation exists. Route-level/role-mapping completeness for new actions is not established. | Reuse; any new permission or mapping needs separate RBAC approval. |
| Activation/deactivation | `User.status`; `AuthService.login/refresh/getProfile`; `JwtStrategy.validate` | Login, refresh, profile and authenticated requests reject inactive users. No member status mutation endpoint/UI found. | Authentication denial behavior exists; administrative lifecycle actions and their assignment/session/history rules do not. | Candidate extension is **Pending Owner Approval**; security and FM-02 impacts need decisions. |
| Search/filter/pagination | User service query only orders by `createdAt desc`; no query DTO found | No user-list query parameters or pagination UI found | Not present in inspected user list. Scale/use need is unspecified; no feature is assumed. | Optional candidate; **Pending Owner Approval**. |
| Audit trail/history | Invitation timestamps and invitation state; `AuthSession.revokedAt`; no general authorization audit event model found. `UserRole` has no lifecycle metadata. | No member role/status history API/UI found | Some invitation/session state exists; actor-attributed role/status history is not evidenced. RBAC reference calls for authorization audit trail, and notes no dedicated model exists. | Candidate needs a separate security/data design and approval. |
| Function Representative dependencies | FM-02 `FunctionRepresentativeAssignment` rows reference `User`; FM-02 SDD says inactive users remain in history and cannot be newly selected | Existing assignment history and active-user eligibility are implemented in FM-02 source; its acceptance/verification status is in the implementation record | User status changes must not delete/rewrite assignment history. FM-02 explicitly leaves the deactivation conflict policy for future User Management work. | Required dependency decision; see OD-04. |

## 4. Actors, roles, and authorization constraints

All proposed behavior in this section is **Pending Owner Approval** unless explicitly identified as an already approved constraint.

### Approved constraints to preserve

- One organization per workspace in Phase 1; `User.organizationId` remains the user organization boundary. Do not create `OrganizationMembership`, global identity, or cross-organization grants.
- Active organizational roles remain Organization Admin, Audit Programme Manager, Auditor, and Reviewer. Do not add roles.
- Organization Admin does not gain audit or report approval authority by virtue of administering users.
- Audit Programme Manager remains limited to relevant programme scope. User Management does not grant programme or audit access.
- Reviewer retains the approved read-only baseline. User Management must not grant review/approval authority.
- Function Representative is a Function-level assignment; Auditee/Process Owner and auditor responsibilities remain resource-level assignments. Employee is an identity, not a system role.
- Backend authorization is authoritative. Frontend visibility checks are supplementary.
- Do not alter existing `users.read` or `users.invite` mappings implicitly. Their current use does not itself approve new role or lifecycle permissions.

### Proposed access model requiring decisions

- Member listing and invitation reads reuse `users.read`, subject to existing backend permission checks.
- Invitation mutations continue using `users.invite` and existing role restrictions unless separately approved.
- Role assignment and lifecycle mutations require explicit backend permissions. Candidate permission codes such as `users.roles.assign` or `users.lifecycle.manage` are labels for discussion only; this SDD does not create them or assign them to any role.
- The owner must decide which role(s) may grant/revoke which of the four active organizational roles, including whether Organization Admin or Audit Programme Manager may be assigned through this feature. This requires a separate RBAC approval before implementation.
- Prevent privilege escalation, invalid role IDs/names, self-service privilege changes, cross-organization target IDs, and any attempt to make Function/Audit assignments into global roles.
- Do not infer that a role assignment alone grants access to every audit or programme. Existing resource scope, assignment requirements, workflow state, and separation-of-duties rules remain authoritative.

## 5. Proposed lifecycle and workflows

Every behavior below is **Pending Owner Approval**.

### 5.1 Member discovery and inspection

1. An authenticated actor with existing `users.read` requests members of the actor's organization.
2. The server derives organization scope from validated principal context, applies it to every query, and returns only the existing safe member projection (ID/reference code, name, email, status, timestamps, role names as permitted).
3. If approved, search/status/role filters and pagination are added under a backward-compatible API contract selected by OD-02.
4. If approved, member detail uses an organization-scoped lookup and returns 404 for unknown or foreign-organization IDs without disclosing cross-organization existence.

### 5.2 Invitations and onboarding

1. Preserve the current invitation creation, listing, revocation, expiry, acceptance, and one-time token behavior.
2. Acceptance continues to create one user under the invitation's organization and role; it does not create a duplicate account to model another responsibility.
3. Invitation creation remains subject to its current `users.invite` permission and allowed roles until a separate RBAC decision changes either.
4. No email delivery is included or implied. The API/UI must not claim an invitation email was sent when delivery is not configured.
5. Any user status/role management feature must be compatible with pending invitations and accepted user uniqueness; conflict and re-invitation rules are open under OD-06.

### 5.3 Role assignment management

If selected and approved: an authorized organization-scoped actor selects an existing active role assignment target; the server validates the actor's approved role-management authority and target organization, rejects unknown/unapproved roles, records the change, and leaves unrelated roles and resource assignments intact. Revocation removes only the selected organizational role assignment and must not delete the user or any Function/Audit assignment history.

The exact allowed role set, actor-to-target constraints, last-admin safeguards, operation semantics (replace versus add/remove), self-change behavior, and history mechanism are unresolved. No permission mapping is proposed as approved.

### 5.4 Deactivation and reactivation

If selected and approved: an authorized actor requests deactivation with a reason where required. The server checks actor authority, organization scope, target state, and approved dependency policy. It never hard-deletes the User or cascades removal of assignments. The status transition and any session revocation/history write must be atomic if supported by the approved data design.

Existing auth code already denies login, refresh, profile access, and JWT-authenticated operations for `INACTIVE` users. The proposed lifecycle should preserve this backend enforcement. Proposed security behavior is to revoke all refresh sessions during deactivation and require a fresh login after reactivation; reactivation must not restore old sessions. Session revocation and authorization history changes require security approval. Existing JWT validation checks status on every protected request, but actual token/session edge cases require tests.

No decision is made here whether deactivation is blocked while a user has active/future Function Representative assignments, audit participant assignments, programme ownership, or pending work. In all cases, User Management must not silently rewrite/delete those records. FM-02 requires inactive users to remain in representative history and bars them from new assignments; exact conflict behavior is an owner decision (OD-04).

Reactivation is a state change, not an automatic role restoration or new invitation. Whether previous roles remain, must be reapproved, or are removed at deactivation is unresolved. Reactivation must not restore sessions or alter historical assignment rows.

### 5.5 Profile changes and history

Self-service profile editing is deferred. If later approved, define separately which fields may change, reauthentication requirements, uniqueness rules for email changes, token/session rotation, and notification needs.

If history is approved, record actor, organization, target user, action, timestamp, outcome/reason, and relevant before/after role/status values; exclude password hashes, invitation/refresh/access tokens, secrets, and unnecessary personal data. Retention, append-only guarantees, failure handling, and whether an audit table or approved event/logging service is used require a separate data/security decision. Do not claim the current schema provides this history.

## 6. Proposed API and frontend changes

These are candidate contracts only, **Pending Owner Approval**. They are not authorization to change existing API behavior. Exact permission codes, DTOs, response schemas, error semantics, compatibility, and route names must be approved before implementation.

| Candidate | Proposed contract | Permission/notes |
|---|---|---|
| Existing member list | Keep `GET /organizations/users`. Optional query parameters for search/status/role/page/pageSize are candidates only. | Existing `users.read`. Decide response compatibility before adding pagination; do not silently change array response. |
| Member detail | `GET /organizations/users/:userId` | Candidate reuse of `users.read`; organization-scoped 404 behavior. |
| Role changes | Candidate `PUT /organizations/users/:userId/roles` with an explicitly approved assignment operation | New or existing permission decision required; do not infer `users.invite` grants role-management authority. |
| Lifecycle | Candidate `POST /organizations/users/:userId/deactivate` and `POST /organizations/users/:userId/reactivate`, with reason/confirmation contract if required | New permission decision required; dependency, session, and audit behavior unresolved. |
| Member history | Candidate `GET /organizations/users/:userId/history` | Requires approved history model/retention and permission decision; no history API exists today. |
| Self profile | Existing `GET /auth/me` remains read-only in this proposal | Profile mutations are deferred; do not change this contract. |

Potential frontend work, all **Pending Owner Approval**:

- Extend the existing Organization Management member section rather than build a duplicate user-management page, unless owner-approved UX indicates a separate route.
- Reuse existing organization service and visual patterns. Add detail, role controls, status actions, filters, history, and loading/empty/error/confirmation/accessibility states only for approved behavior.
- Hide or disable controls as a usability measure, while relying on backend permission checks for security.
- Do not expose invitation tokens, secrets, password/session material, or Function/Audit assignment responsibilities as global roles.

## 7. Data and database impact assessment

No database or schema change is approved or implemented by this proposal.

### Existing schema reuse

- `User` already has `organizationId`, unique email, status, timestamps, and relations to `UserRole`, `AuthSession`, `Invitation`, audit/programme resources, and Function Representative assignments.
- `Role`, `Permission`, `UserRole`, and `RolePermission` are global role/permission records with user-to-role assignment; do not add tenant-specific custom roles or membership tables.
- `Invitation` already stores organization, invited role, inviter, token hash, expiry, acceptance and revocation timestamps.
- `AuthSession` already stores hashed refresh tokens, expiry, and `revokedAt`.

### Possible changes that need separate approval

- Member list/detail and read-only filters may fit existing schema, subject to index/performance review if warranted.
- Role and status history likely need a durable audit-event design because `UserRole` has no actor/history fields and no dedicated authorization audit event model was found. A new table/model, indexes, retention rules, and migration require explicit database and security approval.
- Deactivation may use existing `User.status` and `AuthSession.revokedAt`; exact atomicity, sessions, actor attribution, and history could still require schema/API/security approval.
- New permission records or role mappings require explicit RBAC approval. Seed source edits and any live seed/database operation are separate actions and approvals.
- No new User model, duplicate role tables, redundant status/profile/invitation fields, migration, seed, or database operation is proposed as approved work.

## 8. Proposed acceptance criteria

Each criterion below is **Pending Owner Approval**. The owner may remove, revise, defer, or split criteria before authorizing a story. These are candidate acceptance criteria, not implementation authorization.

| ID | Proposed criterion |
|---|---|
| UM-B3-P01 | An authorized user-list request returns only users whose `organizationId` matches the authenticated organization; the client cannot select or override that organization. |
| UM-B3-P02 | Existing invitation create/list/revoke/accept behavior remains compatible, retains organization and role context, and creates no duplicate identity; invitation responses never claim email delivery unless delivery evidence exists. |
| UM-B3-P03 | If member detail is approved, an authorized same-organization request returns the approved safe profile fields; unknown and foreign-organization IDs return the approved non-disclosing response. |
| UM-B3-P04 | If role management is approved, only explicitly approved actors can assign/revoke only the approved roles; invalid/unapproved roles, unauthorized actor/target combinations, and cross-organization targets are denied without partial writes. |
| UM-B3-P05 | Role changes preserve the single User identity and all unrelated Function/Audit assignments; no assignment is translated into a global role. |
| UM-B3-P06 | If deactivation/reactivation is approved, only authorized same-organization actors can perform valid transitions; repeat/invalid transitions have defined idempotent or conflict behavior and preserve user and history records. |
| UM-B3-P07 | After deactivation, login, refresh, `/auth/me`, and protected API calls are denied; if session revocation is approved, all prior refresh sessions are revoked and reactivation does not restore them. |
| UM-B3-P08 | Deactivation never deletes or silently rewrites Function Representative, audit participant, programme, invitation, or historical records; conflicts follow the owner-approved dependency policy. |
| UM-B3-P09 | If audit history is approved, successful and failed sensitive management attempts record the approved actor/organization/target/action/time/outcome/reason data and do not record credentials, token values, password hashes, or unnecessary personal data. |
| UM-B3-P10 | If list search/filter/pagination is approved, results are stable, validated, bounded, organization-scoped, and meet an owner-approved response compatibility and sorting contract. |
| UM-B3-P11 | Backend guards independently deny missing/insufficient permissions for every protected mutation, regardless of Angular state or direct API invocation. |
| UM-B3-P12 | All changed UI flows provide approved loading, empty, success, validation, error, conflict, and permission states and remain usable by keyboard and assistive technology. |
| UM-B3-P13 | Existing registration, authentication, invitation onboarding, profile read, FM-01, and FM-02 behavior passes the approved regression suite, subject only to explicitly approved compatibility changes. |
| UM-B3-P14 | Required backend/client builds and focused unit, API/integration, security/negative-authorization, organization-isolation, and relevant E2E checks are run and actual results, failures, skips, and limitations are recorded. No check is marked passed without execution. |

## 9. Negative authorization and isolation test scenarios

The scenarios are a **proposed test plan, Pending Owner Approval**. They are not executed by this documentation task.

- Call user list, detail, role, lifecycle, and history routes without a valid JWT; expect authentication denial.
- Call each protected route with a valid user lacking its specific permission; expect backend 403 even when the frontend is bypassed.
- Submit a foreign organization ID in body/query/path where applicable; reject/ignore it and prove data access stays bound to the authenticated organization.
- Request a foreign user's detail, role change, lifecycle action, or history; return the approved non-disclosing result and make no write.
- Attempt role assignment using unknown role IDs, unapproved role names, or proposed-only responsibilities such as Function Representative or Auditee; reject without changing any assignment.
- Attempt role or lifecycle mutation as Auditor, Reviewer, Audit Programme Manager without approved user-management authority, and unauthorized Organization Admin; enforce only the owner-approved matrix. Do not infer grants from a role name.
- Attempt self-escalation, removal/demotion of the last required administrator, and changes to privileged roles; apply the owner-approved safeguards once decided.
- Attempt access with inactive user tokens, refresh sessions, expired/revoked invitations, or an inactive organization; verify denial and no unintended session renewal.
- Race two conflicting role/status changes and verify atomicity, no duplicate/partial assignment, and deterministic conflict handling if concurrency policy requires it.
- Deactivate a user with active/future Function Representative, audit participant, programme manager/owner, or pending work; assert the explicitly approved block/allow policy and that no unrelated history/assignment is cascaded or rewritten.
- Verify history success/failure records include only approved audit fields and never expose token/password/session secrets.
- Verify list search/filter/pagination cannot leak cross-organization results, bypass maximum page size, or produce unstable/ambiguous ordering.

## 10. Dependencies and risks

| Item | Impact | Proposed handling/status |
|---|---|---|
| No approved User Management requirement/story/criteria | No implementation scope can be established | Owner must select/revise candidate scope and approve a versioned requirement/story and exact criteria before implementation. |
| Existing working tree has extensive user changes | Target files include existing modifications/untracked user work | Re-inspect status and every target immediately before authorized work; preserve changes and avoid overlapping edits without review. |
| UserRole lacks assignment history | Role changes cannot be reliably audited from current row alone | Decide whether durable history is required and approve security/data model. |
| FM-02 deactivation dependency is open | Deactivation could leave current/future Function responsibilities assigned to inactive users | Owner decision required; preserve FM-02 rows regardless. Coordinate with audit/programme assignment owners. |
| RBAC mapping for new mutations is unspecified | Wrong grants could enable privilege escalation | Separate explicit RBAC decision and test matrix before adding routes/permissions. |
| Session semantics | Refresh sessions have revocation state; JWT validation rechecks status | Decide whether status transition revokes refresh sessions, requires fresh login after reactivation, and how history is recorded; security review required. |
| API compatibility | Current list is an array; pagination often changes response shape | Approve additive/query contract and compatibility strategy before change. |
| Organization isolation | User email is globally unique; roles and permission mappings are global | Preserve current model; do not add cross-tenant membership or custom tenant roles. |
| Email expectations | Invitation UI states mail is not configured | Keep delivery out of scope unless separately approved and architected. |
| Phase 1A schedule | Roadmap is time-bound, but planning inclusion does not authorize work | Select a bounded approved batch; do not reduce verification or silently expand scope. |

## 11. Open-decision register

All decisions are **Pending Owner Approval**. The recommendation is a proposal, not a default.

| ID | Decision required | Options / recommendation | Approval gate |
|---|---|---|---|
| OD-01 | Which needs are actual Batch 3 requirements? | Select only among list/detail, list enhancements, role assignment, lifecycle, history, profile editing, and other explicitly stated needs. Recommendation: do not treat the gap matrix as a feature backlog. | Product requirement/story approval |
| OD-02 | Is member search/filter/pagination required, and what is its API response contract? | No change; bounded query parameters with legacy response; or a separately versioned paginated response. Recommendation: preserve current no-parameter array response if adding optional capability, but decide before contract work. | Product + API approval |
| OD-03 | Which roles may assign/revoke which active organizational roles, including Organization Admin and Audit Programme Manager? | Define actor-to-target matrix, self-change rules, last-admin safeguard, and whether add/remove or full replacement is allowed. No mapping is recommended as implicitly approved. | Explicit RBAC/security approval |
| OD-04 | What happens when an assigned user is deactivated? | Block while current/future non-cancelled Function Representative or audit/programme assignments exist; or allow inactive status while preserving assignments and enforcing no actions/new selections. Recommendation: block conflicting deactivation until responsibilities are explicitly transferred/ended, then re-check dependencies. Do not cascade or rewrite history. | Product + feature-owner decision; may require API/security changes |
| OD-05 | What happens to roles and sessions on deactivation/reactivation? | Preserve organizational roles and revoke sessions; remove roles at deactivation and require regrant; or another explicit policy. Recommendation: preserve role history and require fresh authentication after reactivation; do not restore old sessions. | Security/RBAC approval; potential schema/API change |
| OD-06 | Invitation interaction with existing member email, inactive account, or pending invitation | Define duplicate, reinvitation, revocation, and reactivation rules while preserving current one-time/expiry protections. | Product + security/API approval |
| OD-07 | What audit history is required and how long retained? | Reuse approved audit-event service if one exists; otherwise design append-only database history with actor/org/target/time/outcome. Current inspected schema has no dedicated authorization event model. | Security + database/privacy approval |
| OD-08 | Is administrator-facing detail necessary, and which fields can be viewed/changed? | Read-only detail; limited self-service name editing; or defer profile edits. Recommendation: defer email/password/account recovery changes to a separate security design. | Product + privacy/security approval |
| OD-09 | Do role/lifecycle changes need confirmation, reason capture, or notifications? | Define by action and sensitivity; no email delivery is assumed. | Product/security/API approval |
| OD-10 | Should existing permission codes/mappings change or should new codes be introduced? | Reuse only where semantics match; otherwise propose new codes and explicit mappings. No seed execution/live permission update is included. | Separate RBAC approval; database/seed operation separately gated |
| OD-11 | What batch/story boundary and implementation files should be authorized? | Choose one or more bounded batches below; list exact SDD/story versions, criteria, files, and separate approval gates in durable register. | Durable owner approval record required |

## 12. Proposed implementation sequence

This is a proposal only. It does not authorize implementation. Each batch requires an owner-approved requirement/story, exact criteria and file boundaries in the durable approval record. Material changes need their separate approvals.

| Proposed order | Candidate batch | Scope candidate | Entry gates |
|---|---|---|---|
| 0 | Requirements and policy decisions | Resolve OD-01 through OD-11; produce approved requirement/SDD/story IDs, criteria, RBAC decision, API decision, and data/security approvals where needed. | Owner selects scope; no product code changes. |
| 1 | Member list/detail (optional) | Reuse existing list/profile; add only approved member detail and/or bounded filtering/pagination. | Product need, response compatibility, `users.read` scope and tests approved. No schema assumed. |
| 2 | Role assignment management (optional) | Reuse `UserRole`; add approved role changes and UI only for approved roles/actors. | RBAC matrix, permission codes/mappings, history requirements and API contract approved. Any permission seed/live update separately authorized. |
| 3 | Member lifecycle (optional) | Add approved deactivate/reactivate actions, assignment conflict policy, session behavior, and UI. | Product, FM-02/audit dependency, security, API and any database decisions approved. |
| 4 | Durable history (if required) | Add approved actor-attributed history and read view. | Data model, retention/privacy, append-only and access rules approved; additive migration reviewed and execution separately authorized. |
| 5 | Integrated verification and acceptance | Run scoped API, negative authorization, tenant isolation, role/lifecycle, invitation/auth regression, frontend, build and approved database tests. Record evidence per criterion. | Batch-specific test fixtures and verification scope approved; no production/development data. Owner acceptance remains separate. |

Do not combine batches simply to fit the schedule if their decisions or boundaries are unresolved. Preserve registration, invitation, authentication, FM-01, and FM-02 behavior; do not apply migrations, seed, operate on databases, commit, push, deploy, accept, or release without separate authorization.

## 13. Verification strategy

After a future implementation is separately authorized, use the repository's existing Angular/NestJS/Prisma testing infrastructure. The approved test plan should include:

- Service/unit tests for allowed transitions, role validation, search/query validation, session revocation and history projection as applicable.
- API/controller tests for guards, DTO validation, error semantics, and backward compatibility.
- Integration tests for organization-scoped queries and atomic user/role/session/history updates. Any database suite must use an explicitly verified disposable database; migration execution is separately authorized.
- Negative authorization tests that call APIs directly, independently of Angular guards.
- Frontend tests for the approved states and role/permission visibility, while treating UI checks as supplementary.
- Regression coverage for registration, authentication, invitation create/revoke/accept, profile read, organization listing, FM-01, and FM-02 affected paths.
- Backend/frontend builds and relevant lint checks if required by the approved work item.

This proposal task ran no tests, builds, migrations, seeds, or database operations. Future implementation evidence must record exact commands/results, failures, skips, and limitations; tests do not establish owner acceptance.

## 14. Traceability and proposed approval request

| Requirement | Proposed design area | Proposed acceptance | Status |
|---|---|---|---|
| UM-B3-P01 list isolation | §§3, 5.1, 6 | UM-B3-P01, P11 | Pending Owner Approval |
| UM-B3-P02 invitation compatibility | §§3, 5.2 | UM-B3-P02, P13 | Pending Owner Approval |
| UM-B3-P03 member detail (optional) | §§5.1, 6 | UM-B3-P03 | Pending Owner Approval |
| UM-B3-P04/P05 role assignment (optional) | §§4, 5.3, 6, 7 | UM-B3-P04, P05, P11 | Pending Owner Approval; separate RBAC gate |
| UM-B3-P06/P07 lifecycle (optional) | §§5.4, 6, 7 | UM-B3-P06, P07 | Pending Owner Approval; separate security/API gate |
| UM-B3-P08 assignment preservation | §§5.4, 10 | UM-B3-P08 | Pending Owner Approval; dependency decision required |
| UM-B3-P09 history (optional) | §§5.5, 7 | UM-B3-P09 | Pending Owner Approval; separate data/security gate |
| UM-B3-P10 list controls (optional) | §§5.1, 6 | UM-B3-P10 | Pending Owner Approval |
| UM-B3-P11–P14 verification/UI/regression | §§8–9, 13 | Same IDs | Pending Owner Approval |

### Proposed owner approval record — not an approval

If the owner decides to authorize implementation later, record a separate durable approval that identifies:

- The exact approved requirement/SDD/story IDs and versions.
- The selected candidate requirements and excluded/deferred items.
- Exact approved acceptance criteria and tests.
- Exact implementation file boundaries and permitted API/UI/database changes.
- Any separately approved architecture, security, RBAC, API, schema/migration, dependency, or infrastructure decisions.
- Explicitly excluded migration execution, seed/database operations, acceptance, commit/push, deployment, and release unless separately authorized.

**Current approval status: Pending Owner Approval. No owner approval has been recorded or inferred by this proposal.**

## 15. Source references

- [Documentation index](../../../README.md)
- [Product Development & Engineering Plan](../../overall-product-development-engineering-plan.md)
- [Decision and approval register](../../../approvals/decision-and-approval-register.md)
- [Architecture Baseline v1.0](../../../architecture/overall-product-architecture-baseline.md)
- [ADR-AR-01 — Tenancy](../../../architecture/architecture-decisions/ADR-AR-01-tenancy.md)
- [ADR-AR-08 — Security and infrastructure](../../../architecture/architecture-decisions/ADR-AR-08-security-infrastructure.md)
- [RBAC Specification v1.0](../../../engineering/rbac-specification.md)
- [Organization and audit programme requirements](../organization-audit-program-planning.md)
- [FM-01 implementation record](../function-management/FM-01-implementation-record.md)
- [FM-02 SDD](../function-management/FM-02-function-representative-management-SDD.md)
- [FM-02 implementation record](../function-management/FM-02-implementation-record.md)

## 16. Deliverables and changed files

This proposal contains the existing-functionality reuse/gap matrix (§3), proposed acceptance criteria (§8), open-decision register (§11), proposed implementation sequence (§12), verification strategy (§13), and proposed approval request (§14).

**File created:** `docs/product/functional-requirements/user-management/UM-B3-user-management-SDD-proposal.md`.

No existing file was changed. No application source, schema, migration, seed, environment, infrastructure, approval register, or documentation index was modified. All pre-existing modified and untracked work was preserved.
