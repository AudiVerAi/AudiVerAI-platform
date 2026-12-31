# AudiVerAI - Role-Based Access Control (RBAC) Specification v1.0

**Status:** Approved architectural reference within the scope recorded by RBAC-01 and the policy clarifications recorded by RBAC-02. The future-state role/resource matrix in section G is Proposed and non-granting. Approval of this reference does not approve every matrix entry or establish implementation evidence.

**Version:** 1.0

**Approval provenance:** RBAC-01 records an owner-provided resume request as the source for the architectural reference and the three role decisions named there. No approval date, signatory, or signature artifact was supplied. RBAC-02 records the subsequent owner-confirmed policy clarifications and documentation-only scope. These records do not authorize application, schema, permission-seed, database, or release changes.
**Authority:** This specification follows the canonical Architecture Baseline. It does not authorize implementation of future capabilities.

## A. Purpose and scope

This document defines AudiVerAI's role, permission, tenancy, assignment, and workflow authorization model. Phase 1 retains the existing brownfield identity and permission-based RBAC architecture. Authorization applies at the authenticated user, organization, permission, resource, assignment, and workflow-state boundaries appropriate to each operation. Approval labels in this document distinguish approved constraints and decisions from proposed future-state design and observed source behavior.

The canonical source is the [Overall Product Architecture & Engineering Baseline v1.0](../architecture/overall-product-architecture-baseline.md), especially Reviews 1 and 8 and derived ADR-AR-01 and ADR-AR-08. This specification records the approved role-model decisions and preserves the FM-01 permission matrix in section F. RBAC-01 and RBAC-02 are documentation and policy records; neither proves that a permission mapping exists in the database or authorizes implementation.

Current implementation includes NestJS JWT authentication and permission guards, Prisma user/role/permission models, and Angular route/control visibility checks. These facts do not establish complete enforcement for every future resource.

## B. Authorization principles

1. **Least privilege:** grant only actions needed for current responsibility.
2. **Default deny:** protected operations require explicit permission and applicable scope; missing or invalid authority denies.
3. **Organization isolation:** derive organization scope from authenticated server context, never an untrusted request field.
4. **Resource-level authorization:** a module permission alone does not grant every object; validate ownership, organization, relationships, and policy.
5. **Assignment-based authorization:** audit visibility requires an applicable audit assignment; organization membership alone does not grant visibility to every audit. Review, CAPA, and competence actions require applicable current assignment and scope.
6. **Programme scope:** Audit Programme Manager authority requires both the organizational role and scope to the relevant programme.
7. **Workflow-state authorization:** allow only valid transitions by an authorized actor on the correct state/version.
8. **Separation of duties:** a user must not approve their own submission. Approval must be performed by an independently authorized person.
9. **Backend authority:** API authorization is the security boundary; Angular checks are supplementary.
10. **Auditability:** record privileged and business-significant authorization decisions and changes.
11. **Controlled expansion:** roles, permissions, approval authority, assignments, and cross-organization access require an approved specification and owner authorization.

## C. Identity and tenancy

### Approved Phase 1 model

- One organization/company per AudiVerAI workspace; each user has one owning organization through **User.organizationId**.
- Retain Organization, User, UserRole, Role, Permission, and RolePermission.
- Do not introduce OrganizationMembership, global user identity, cross-organization grants, consultant cross-client access, buyer-supplier collaboration, or certification-body collaboration in Phase 1.
- Organization-scoped invitations retain organization and role context; acceptance creates a user in that organization with the invited role.
- Scope API operations, database queries, background work, evidence/files, storage, reports, and exports to the owning organization. Validate the complete parent/resource relationship chain.
- Derive tenant identity from the validated principal. Reject tenant substitution through URL, query, header, or body.
- User and organization active status are prerequisites for valid authenticated requests.

### Existing schema constraints

User email and role name are globally unique. Role and RolePermission records are not organization-owned; organization is attached to User. UserRole links a user to a global role, and no OrganizationMembership model exists. The schema therefore does not represent tenant-specific custom roles or RolePermission mappings. Do not change this model or imply custom organization roles exist without separate approval.

### Older PDS conflict

The older Master Product Design Specification describes cross-client memberships and consultancy grants. Those assumptions conflict with the newer approved Architecture Baseline and are deferred. The PDS cross-client membership requirement is not Phase 1 scope and does not authorize OrganizationMembership or cross-organization access.

## D. Role and responsibility classification

An **organizational role** is a durable role assigned under the current one-organization user model. An **assignment** is resource-specific authority and does not itself create a permanent organizational role.

### Active organizational role baseline

The active organizational role baseline is **Organization Admin**, **Audit Programme Manager**, **Auditor**, and **Reviewer**. Resource-level responsibilities below do not create additional global roles.

| Organizational role | Purpose and responsibilities | Restrictions, scope, and authority | Current implementation status |
|---|---|---|---|
| **Organization Admin** | Administers organization and members within explicitly granted permissions. | Organization scope. No implicit audit, finding, report, competence, or CAPA approval authority. Audit visibility remains assignment-based. | Role and generic RBAC source exist. FM-01 mapping is documented separately; other source mappings are not proof of live grants or approved module policy. |
| **Audit Programme Manager** | Manages authorized programme work. | Authority requires this organizational role and scope to the relevant programme. The role alone does not grant access to every programme or audit. | Role-model decision is recorded. Role mapping and programme-scope enforcement are not established by this specification. |
| **Auditor** | Performs permitted work on assigned audits. | Audit visibility and actions are assignment-based and constrained by permission and workflow state. | Role exists; FM-01 view-only mapping is documented. Full audit assignment enforcement is not established. |
| **Reviewer** | Read-only baseline access to resources made available by applicable policy and scope. | The role alone grants no review, approve, reject, report-issue, or mutation authority. | Role exists; FM-01 view-only mapping is documented. No additional review authority is implied. |

### Resource-level assignments

| Assignment | Scope and responsibility | Status |
|---|---|---|
| **Function Representative** | Assigned at Function level; not a global role. | FM-02 assignment model is documented and implemented in source; verification and permission-record initialization remain as stated in its implementation record. |
| **Lead Auditor** | Assigned to an audit; leads permitted work and submits it for required independent approval. | `LEAD_AUDITOR` exists as a participant value; complete action enforcement is not established. |
| **Auditee / Process Owner** | Assigned to an audit or relevant process; responds to permitted requests. | `AUDITEE_CONTACT` exists as a participant value; response and visibility enforcement is not established. |
| **CAPA Owner** | Would own a specific CAPA and submit completion evidence. | Deferred until CAPA implementation; no current role or capability is established. |

### Explicit authority and reserved capabilities

- **Report Approver** is an explicitly authorized capability, not an automatic organizational role grant. It requires qualification, relevant scope, explicit permission, and independent authorization. No report approval implementation is claimed.
- **Competence Evaluator** requires explicit authorization and qualification within scope. The detailed capability remains future design; no implementation is claimed.
- **Platform Super Admin** is reserved for platform operations and controlled break-glass access. It grants no routine unrestricted client-evidence access.
- **Consultant Workspace Admin** is deferred; cross-organization membership or access is not authorized.
- **Agent Service Principal** is deferred to a future phase; no autonomous Phase 1 actions are authorized.
- **Employee** is a user identity, not a separate global RBAC role.

### Unresolved proposal: Findings Reviewer

The Findings Reviewer capability appeared in an earlier future-state proposal. It is **unresolved and outside the active role model**. It is distinct from the organizational Reviewer role and from Report Approver. Do not treat it as an assignment type, permission, or grant unless the owner decides its status and scope.

### Explicitly approved role-model and policy decisions

1. Reviewer is an organizational role with a read-only baseline; additional review authority requires explicit authorization.
2. Audit Programme Manager is an organizational role, and access requires scope to the relevant programme.
3. Report Approver requires explicit approval authority subject to qualification, resource scope, and separation-of-duties checks.
4. Audit visibility is assignment-based; organization membership alone does not grant visibility into every audit.
5. A user must not approve their own submission; approval must be performed by an independently authorized person.
6. Findings Reviewer remains unresolved and outside the active role model.

## E. Permission catalogue

### Naming and actions

The target convention for new granular codes is **module.resource.action**, for example **audit.finding.approve**. Existing approved codes remain stable and must not be renamed here. The approved FM-01 codes use the existing **functions.action** form and remain unchanged.

Action categories include **view/read**, **create**, **update**, **delete**, **assign**, **submit**, **review**, **approve**, **reject**, **reopen**, **change_status**, and **export**. Review, approval, and rejection are distinct actions.

A permission describes an action capability; it does not itself grant unrestricted resource access, cross-organization access, assignment, approval qualification, or valid workflow state. Feature requirements define codes and scope. This catalogue does not claim every future permission record exists.

FM-01 codes: **functions.view**, **functions.create**, **functions.update**, **functions.change_status**. No delete permission is included.

## F. Approved FM-01 permission matrix

This approved matrix remains unchanged.

| Role | View Functions | Create | Update | Change status |
|---|---:|---:|---:|---:|
| Organization Admin | Yes | Yes | Yes | Yes |
| Auditor | Yes | No | No | No |
| Reviewer | Yes | No | No | No |

NestJS enforcement is authoritative; Angular visibility is supplementary. No other role grant follows from this matrix.

## G. Proposed future module authorization matrix

**Status: Proposed future-state design; non-granting.** This matrix is not an approved permission mapping, database grant, implementation fact, or authorization for a feature story. Every cell remains subject to an approved SDD/story and explicit authorization. Audit visibility in every column requires an applicable audit assignment; organization membership alone is insufficient. Programme Manager access requires both the organizational role and relevant programme scope. Any approval must be performed by an independently authorized person who did not submit the item. The exact permissions, eligible approver roles, qualification rules, and workflow contracts remain feature-specific unless separately approved. **R*** means proposed read-only access subject to these scope rules. **A*** means proposed approval capability only with the independence rule. A dash means no proposed baseline grant.

| Resource | Org Admin | Programme Manager | Lead Auditor | Auditor | Reviewer | Auditee / Process Owner | Report Approver | CAPA Owner | Competence Evaluator |
|---|---|---|---|---|---|---|---|---|---|---|
| Tenant users / roles | CRU | - | - | - | - | - | - | - | - |
| Audit programme | R* | CRU | R* | R* assigned | R* assigned | - | R* assigned | - | - |
| Audit plan | R* | CRUA | CRU assigned | R assigned | R assigned | R relevant | R assigned | - | - |
| Criteria published packs | R* | R* | R* | R* | R* | R assigned | R assigned | R relevant | R relevant |
| Evidence | R* | R* | CRU assigned | CRU assigned | R assigned | CR assigned | R assigned | R relevant | R relevant |
| Draft findings | R* | R* | CRU assigned | CRU assigned | R assigned | R shared | R assigned | R relevant | - |
| Approve finding | - | A* | - | - | - | - | - | - | - |
| Issued audit report | R* | R* | R assigned | R assigned | R assigned | R permitted | A* to issue | R relevant | - |
| CAPA action | R* | R* | R relevant | R relevant | R relevant | R relevant | R relevant | CRU assigned | - |
| Effectiveness verification | - | A* | A* if independently authorized | - | - | - | A* if independently authorized | - for own action | A* within qualified scope |

This constrained reference is not a substitute for detailed contracts. Where no assignment/scope policy is approved, do not implement the cell as a permission grant. Deletion, bulk access, cross-organization access, and unlisted actions remain denied absent explicit approval.

## H. Resource-level authorization

- **Organization:** derive scope from the validated principal; check active user and organization. Client-supplied organization IDs are not authority.
- **Programme:** verify owning organization; Audit Programme Manager access requires both the organizational role and scope to the relevant programme. Related resources must share organization.
- **Audit:** require an applicable audit assignment for visibility and actions; organization membership alone does not grant access to every audit. Verify organization, programme relationship, participant assignment, audit state, and actor responsibility.
- **Evidence:** verify organization, audit, allowed links, action rights, quarantine/scan state, and download/AI-use policy. Authorize each file request.
- **Findings:** verify organization/audit, assignment, state, independence, and exact version before a decision. Findings Reviewer remains unresolved and is not an active assignment or permission.
- **Reports:** verify organization, audit, report version/release state, and explicit approver authority before issue or download.
- **CAPA:** verify linked finding/audit, assigned owner, allowed transition, evidence, and independent verifier.
- **Competence:** verify subject, evaluator qualification/scope, and evidence access.

Nested queries, exports, jobs, storage operations, and caches must preserve these boundaries. A resource ID is a lookup key, not proof of access.

## I. Assignment-based authorization

Organizational roles provide baseline capabilities; assignments narrow them and do not automatically widen them.

- Programme Manager access requires the organizational role plus scope to the relevant programme; a role without programme scope is insufficient.
- Lead Auditor/Auditor assignments scope actions to the identified audit.
- Auditee assignments scope response/evidence actions to the relevant request/process.
- CAPA Owner assignment is resource-specific; verification must be independent.
- Competence evaluator scope identifies the qualification/decision domain.
- Assignment changes and revocations must affect subsequent requests and applicable jobs.

Organization membership alone does not grant visibility into every audit. The exact assignment representation for each audit action remains feature-specific. Findings Reviewer remains an unresolved proposal and is not part of the active model.

The schema includes audit participant values LEAD_AUDITOR, AUDITOR, AUDITEE_CONTACT, and APPROVER. These values do not define every permission or approval policy here.

## J. Separation of duties

- Organization Admin has no automatic finding or report approval authority.
- A user must not approve their own submission. Approval must be performed by an independently authorized person.
- Lead Auditor cannot bypass independent review or approve their own draft by virtue of assignment.
- CAPA Owner cannot independently verify their own corrective action.
- Report approval needs explicit permission, qualification, scope, assignment, valid workflow state, and an independently authorized approver.
- The exact approver eligibility rules for each submission type remain to be specified; this document does not invent an approver role or qualification policy.
- Decisions apply to the exact resource and workflow version; stale decisions must be rejected or re-evaluated.
- Policy exceptions and override mechanisms are not defined here and require an owner decision. This specification does not create an exception to the prohibition on self-approval.

## K. Backend enforcement

NestJS is the authoritative enforcement point.

### Current implementation observed

- JwtAuthGuard/JwtStrategy validate token identity and require active user and organization.
- RequirePermissions metadata and PermissionsGuard load permission codes through the authenticated user's roles and organization context.
- FM-01 controller routes declare each of the four permissions. FunctionsService receives the authenticated organization ID and scopes queries/writes.
- Role and RolePermission are global schema records; the user's User.organizationId is checked during permission lookup. Role definitions are not tenant-specific.
- PermissionsGuard returns true when a route has no permission metadata. Each protected route therefore needs explicit protection; the existence of a guard does not prove a complete route audit.
- FM-01 tests and evidence are listed in its implementation record; this does not establish future-module coverage.
- Permission definitions and mappings in the seed source do not prove live database state. The FM-01 record reports a specific verification for four Function permissions and six role mappings; FM-02 records that its permission seed was not executed.
- Current audit controller/service source uses organization-scoped list/detail queries; it does not establish assignment-filtered audit visibility. Selected audit writes check for an assigned auditor, but full route/resource coverage is not established.
- Current programme routes use generic permission codes. Source checks that a selected manager belongs to the organization, not that the actor has the Audit Programme Manager role and relevant programme scope.
- The inspected audit controller does not establish independent approval enforcement for submissions. Architecture Baseline ADR-AR-04 records Organization Head plan approval and prohibits planner self-approval; implementation status remains unverified here.

### Required for protected features

Declare explicit permission metadata on protected routes; fail closed on absent/denied authority. Enforce organization, object, relationship, assignment, and workflow rules in service/domain operations. Validate nested resources and state/version for each mutation. Apply equivalent checks to jobs, exports, evidence, storage URLs, and AI requests. Reject tenant/resource substitution without disclosing foreign-resource existence. Test each boundary.

## L. Frontend enforcement

Angular should provide permission-aware navigation, route restrictions, action visibility, access-denied handling, and avoid loading/rendering unauthorized data. Handle 401/403 without leaking data and refresh state after authorization changes.

FM-01 currently mirrors its approved matrix using role names because /api/auth/me returns role names, not permission codes. This client check is a visibility aid, not an authoritative permission source. No general frontend enforcement of audit assignment visibility or programme scope is established by this Function-specific mirror. Matrix changes require coordinated client/server tests.

## M. Authentication and account security

### Current implementation observed

Login uses email/password. Registration and invitation acceptance hash passwords with bcrypt (work factor 12 in current service). Access tokens are bearer JWTs; refresh sessions store a refresh-token hash and support expiry/revocation. Angular AuthService keeps token values in service memory. Login is rate-limited to five requests per minute. JWT validation requires active user and organization. Never expose password hashes, credentials, tokens, invitation tokens, or secrets in logs/docs.

The inspected code does not establish MFA or an external identity provider.

### Approved direction and open item

The Architecture Baseline requires MFA for privileged administrators. MFA must be implemented and verified before claiming compliance for a privileged production use case. OIDC/OAuth is recommended; the identity provider and protocol/session architecture remain OPEN. Changes require explicit security/architecture approval.

## N. Authorization audit trail

Record role/permission changes, invitations and role assignments, assignment grants/revocations, privileged access, approvals/rejections, exceptions, and sensitive access where policy requires. Include actor, organization, action, target resource/version, time, outcome/reason, and correlation information; exclude credentials and unnecessary sensitive data.

Inspection found no dedicated authorization audit-event model in the current Prisma schema. This is an implementation gap for separately approved design; this document does not claim such an audit trail exists and does not authorize schema/logging changes.

## O. Authorization testing

Approved feature work should include positive and negative tests for:

- Intended role/action combinations and default-denied combinations.
- Cross-organization resource ID substitution in URL, query, and body.
- Unauthorized evidence download, storage access, export, and AI access.
- Direct API calls bypassing Angular controls.
- Unassigned auditor/reviewer/auditee/CAPA owner/evaluator access.
- Self-approval denial for every submission/approval flow and other applicable separation-of-duties violations.
- Invalid, stale, or out-of-order transitions and version changes.
- Background jobs after assignment/user access is revoked.
- Inactive user/organization, expired/revoked session/invitation, and permission changes.
- Foreign-resource existence disclosure.

Record actual test names, commands, results, failures, skips, and limits. Plans and mocks are not execution evidence.

## P. Implementation roadmap

This is a governance reference, not a roadmap revision or implementation authorization.

| Area | Boundary |
|---|---|
| Existing identity/RBAC foundation | Preserve existing models, invitations, JWT guards, and mappings. Strengthen only under an approved story. MFA remains required without an implementation claim. |
| FM-01 Function Catalogue | Follow section F and the FM-01 implementation record; do not expand its scope. |
| Function Management expansion | Representatives and other relations need separate story, scope, and impact approval. |
| Programme Management | Specify programme role/permission assignments and tenant checks in its own SDD/story. |
| Audit Planning | Specify planner/participant/Organization Head approval, exact-version, and self-approval policy. |
| Audit Execution | Specify Lead Auditor/Auditor/Auditee assignment and workflow permissions. |
| Findings and Reporting | Specify reviewer/approver qualifications, assignment, independence, version, and access. |
| CAPA | Specify owner and independent effectiveness verification separately. |
| Competence Management | Specify evaluator qualifications, scope, evidence, and history separately. |
| P2 Agent Service Principals | Requires separate P2 approval, machine identity, bounded scopes, revocation, human gates, audit, and adversarial tests; no autonomous Phase 1 actions. |

## Q. Deferred requirements and architecture decisions

### Approved Phase 1 decisions

Brownfield single-organization tenancy using User.organizationId and existing RBAC; unchanged FM-01 matrix; active organizational roles are Organization Admin, Audit Programme Manager, Auditor, and Reviewer; Reviewer is a read-only baseline; Audit Programme Manager access requires role plus programme scope; audit visibility is assignment-based; users cannot approve their own submissions; Report Approver requires explicit qualified/scoped authority; Organization Admin has no implicit audit approval; backend is authoritative. Findings Reviewer remains unresolved and outside the active role model.

### Existing implementation

The schema/guards support generic role and permission checks. Auth, invitations, programme, audit, and FM-01 code exists, but coverage varies. See the FM-01 implementation record for its status/evidence. A role enum, decorator, UI condition, or model relation alone does not prove complete authorization.

### Future, deferred, and open

- Findings Reviewer is unresolved and excluded from the active role model. Report Approver, CAPA Owner, and Competence Evaluator feature authorization, detailed programme policy, authorization event trail, MFA, and job/storage coverage require feature-level specifications and evidence.
- OrganizationMembership, global identity, consultant cross-organization access, buyer-supplier and certification-body collaboration are deferred and unauthorized in Phase 1.
- Platform Super Admin, Consultant Workspace Admin, and Agent Service Principal are reserved; this document creates no role/permission.
- OIDC/OAuth provider is open.
- Role/permission schema changes, per-organization custom roles, new approval authority, or material security changes require separate design/approval.
- The older PDS is subordinate where it conflicts with the Architecture Baseline.

## R. Governance and change control

This approved architectural reference is not blanket implementation authorization. Its future-state matrix is Proposed and non-granting. Every feature still requires an approved requirement, SDD, story, exact acceptance criteria, implementation authorization, and verification evidence. This approval does not authorize a later feature, permission expansion, schema change, migration, seed execution, deployment, or release.

Changes to tenancy, identity, role/permission architecture, approval authority, or security boundaries require explicit owner decision, impact analysis, updated decision/approval record, and a superseding specification/ADR where applicable. Preserve history and identify each source and approval status.

The roadmap remains subject to the authority and status in the documentation index and approval register. Do not independently reorder, expand, or reinterpret it.

