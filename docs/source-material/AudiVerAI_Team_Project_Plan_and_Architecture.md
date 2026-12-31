# AudiVerAI — Team Project Plan & System Architecture

**Four-person delivery plan | Proposed 12-week MVP | Architecture and workflow baseline**

> Prepared from the uploaded AudiVerAI Master Product Design Specification v1.0 (25 Oct 2026), Development, Deployment & Architecture Discussion Notes v2.0 (11 Oct 2026), and AudiVerAI features document. Recommendations and scheduling estimates in this plan are proposed planning choices, not approved decisions or evidence of existing implementation.
## 1. Executive plan

Build a secure, multi-tenant, modular-monolith MVP around one complete first-party internal-audit journey. Do not begin with autonomous agents, certification-body workflows, offline-first mobile, or multiple specialized audit domains. The 12-week schedule below is a proposed planning baseline and should be re-estimated after Week 1 capacity and technical checks.
## 2. Four-person team and ownership

### Member 1 — Product, UX & Audit Domain Lead
- Own product backlog, user stories, acceptance criteria and weekly scope decisions.
- Coordinate with audit-domain SMEs; validate first-party ISO internal-audit workflows and rights-cleared criteria.
- Own Angular UX structure/design tokens with frontend implementation support; review usability and accessibility.
- Maintain decisions, demo script, product documentation and pilot feedback.

### Member 2 — Frontend Lead (Angular + TypeScript)
- Own Angular app shell, routes, workspace context, reusable components, forms and API client integration.
- Implement programme/audit workspace, checklist, evidence, findings, report and CAPA screens.
- Enforce UI permission states and human-vs-AI draft labels; never treat UI guards as backend security.
- Own frontend tests, accessibility checks, error/loading/empty states and frontend build.

### Member 3 — Backend & Database Lead (NestJS + MySQL)
- Own modular monolith structure, REST/OpenAPI contracts, domain services, migrations and seed fixtures.
- Implement identity/tenancy, authorization, criteria packs, audit state machines, findings, reports and CAPA.
- Own tenant-isolation tests, immutable versioning, idempotency, audit events and database migration safety.
- Coordinate AI gateway integration contract with Member 4.

### Member 4 — AI, QA & DevOps Lead
- Own provider-neutral AI gateway, source-grounded task contracts, prompt/version tracking and evaluation fixtures.
- Own Docker Compose, CI pipeline, dependency/secret checks, test automation and staging deployment proposal.
- Coordinate evidence scanning/storage integration, observability, backup/restore and release checklist.
- AI remains draft-only in Phase 1; agent execution stays disabled (AGENTS_ENABLED=false).

**Shared rule:** Each work package has one directly responsible owner (DRI), but no module is developed in isolation. Members review one another's work and integrate at least twice per week.

## 3. Proposed 12-week delivery plan

| Week | Focus | Main work | Work split | Exit evidence |
|---|---|---|---|---|
| 1 | Kickoff, architecture decisions & repo setup | Agree MVP scope, ADR owners, repo structure, coding conventions, branch protection, local environment checks. | M1: product scope/backlog; M2: Angular scaffold/design tokens; M3: NestJS scaffold/DB decision; M4: Compose + CI skeleton. | Approved MVP backlog; repo builds in CI; decisions logged; local toolchain checklist |
| 2 | Skeleton & API contract | Frontend shell, backend health endpoints, MySQL connection, first migration, OpenAPI conventions, test harness. | M1: acceptance criteria + wireframes; M2: routes/layout/auth shell; M3: health API + migration; M4: Docker/CI/unit test pipeline. | Angular loads; API live/ready checks work; migration runs; CI green |
| 3 | Identity, organizations & tenancy | Users/memberships/roles, workspace switcher, authorization service, cross-tenant negative tests. | M1: permission matrix review; M2: workspace UI; M3: org/membership/role APIs; M4: security test fixtures and CI gates. | Workspace membership enforced server-side; T-001/T-018-style tests pass |
| 4 | Criteria pack engine | Domain registry, pack drafts, rights metadata, CSV/JSON import validation, review/publish lifecycle. | M1: rights-cleared seed content + review workflow; M2: pack list/editor/validation screens; M3: schema + lifecycle APIs; M4: import tests and fixtures. | Draft → review → approve → publish works; published version immutable |
| 5 | Audit programme & first-party audit setup | Programmes, audit creation, scope/objectives, criteria version pinning, assignments and plan lifecycle. | M1: audit workflow/UAT cases; M2: programme/audit wizard; M3: programme/audit/assignment APIs; M4: integration tests and demo data. | Create and plan a FIRST-party internal audit using approved pack version |
| 6 | Checklist & audit execution | Criterion-linked questions, observations, audit status transitions, assignment-scoped access. | M1: checklist acceptance review; M2: checklist and audit workspace; M3: question/observation APIs + guards; M4: E2E test flow. | Auditor can run checklist; every question links to criterion ID; forbidden transitions blocked |
| 7 | Evidence lifecycle | Private object-storage adapter (local adapter for dev; S3 adapter when approved), metadata, versions, links, scan/quarantine boundary. | M1: evidence UX acceptance; M2: evidence panel/upload states; M3: metadata/link/download-intent APIs; M4: storage/scan integration and threat tests. | Authorized upload/link/read flow; cross-tenant download denied; unsafe files never become available |
| 8 | Findings, reviews & approvals | Observation vs proposed finding vs approved/issued finding; reviewer gates; history and approval events. | M1: classification/review policy decisions with audit SME; M2: finding forms/review queue; M3: state machine/approval service; M4: authorization and workflow tests. | No finding can be issued without required human approval |
| 9 | Report generation & CAPA | Draft report, approval, immutable issued artifact, CAPA ownership, evidence and effectiveness verification. | M1: report acceptance/UAT; M2: report/CAPA screens; M3: report snapshot + CAPA APIs; M4: report idempotency and regression suite. | End-to-end audit produces reviewed report and tracks a CAPA to separate verification |
| 10 | AI Copilot — bounded tasks | Provider-neutral gateway, source IDs, prompt/model version trace, human review and provider-disabled fallback. | M1: AI output policy and SME examples; M2: Copilot panel/source display; M3: authorized task endpoint + AI run/suggestion records; M4: adapter, evaluation set, prompt-injection tests. | AI question/evidence summary drafts include sources; unsupported result says insufficient evidence; manual workflow works if AI is off |
| 11 | Hardening, usability & integrated testing | Tenant/security tests, accessibility, performance baseline, migrations, backup/restore runbook and defect triage. | M1: UAT and backlog triage; M2: accessibility/error states; M3: security fixes/schema review; M4: CI quality gates, restore drill and deployment rehearsal. | Release-blocking tests pass; known risks documented; staging deploy reproducible |
| 12 | Pilot readiness & demonstration | Controlled pilot rehearsal, user guide, incident/rollback runbooks, final scope review and release recommendation. | M1: demo/UAT coordination; M2: frontend polish; M3: backend/data integrity review; M4: staging/monitoring/restore evidence. | Signed pilot checklist; demo follows real audit flow; no claim of production readiness without approvals |

## 4. Milestones and gates

| Gate | Target | Exit criteria |
|---|---|---|
| G0 — A0 Architecture baseline | End of Week 1 | Product owner + architect approve scope, open ADRs, tenant/security principles and initial hosting decision path. |
| G1 — Skeleton ready | End of Week 2 | Frontend/backend/database run locally; migration and CI checks pass. |
| G2 — Tenant-safe core | End of Week 3 | Membership/authorization works and cross-tenant negative tests pass. |
| G3 — Audit core | End of Week 6 | Approved criteria version can be used in a first-party audit and checklist. |
| G4 — Evidence/findings/reports | End of Week 9 | Human-reviewed report and CAPA lifecycle work end to end. |
| G5 — AI assurance | End of Week 10 | AI drafts are source-grounded, permission-filtered, reviewable and safely disabled by configuration. |
| G6 — Pilot readiness | End of Week 12 | UAT, security checks, restore evidence, operational runbooks and release approval are complete. |

## 5. System architecture

### 5.1 Logical architecture diagram

```mermaid
flowchart TB
    U[Auditors, managers, auditees] -->|HTTPS| EDGE[Nginx / HTTPS edge]
    EDGE -->|Angular assets| FE[Angular 22 SPA]
    EDGE -->|/api/v1| API[NestJS modular monolith]
    FE -->|REST + OpenAPI client| EDGE
    API --> AUTH[Identity, tenant & RBAC]
    API --> AUD[Programme, audit & workflow modules]
    API --> CRIT[Domain & criteria pack engine]
    API --> EVID[Evidence metadata & access service]
    API --> FIND[Findings, approvals, reports & CAPA]
    API --> AI[Provider-neutral AI Gateway]
    API --> EVT[Audit events, notifications & observability]
    AUTH --> DB[(MySQL 8.4)]
    AUD --> DB
    CRIT --> DB
    EVID --> DB
    FIND --> DB
    AI --> DB
    EVID --> OBJ[(Private object storage: S3 in approved AWS deployment)]
    AI --> MODEL[Approved external AI provider]
    API --> WORK[Optional bounded worker / outbox]
    WORK --> DB
    WORK --> OBJ
    API --> OBS[Logs, metrics, secrets & alerts]
    AGENT[Phase 2 agent runtime: disabled in P1] -. gated / later .-> API
```

### 5.2 Architecture decisions

- **Frontend:** Angular 22 + TypeScript (proposed, approval pending).
- **Backend:** Node.js 24 LTS + NestJS/TypeScript modular monolith (proposed).
- **Database:** MySQL 8.4 with versioned migrations; ORM remains open (Prisma vs TypeORM).
- **Edge:** Nginx serving compiled SPA and reverse-proxying `/api/v1`.
- **Evidence:** private S3 in approved AWS deployment; local development can use a storage adapter/test implementation.
- **AI:** provider-neutral gateway; rights- and permission-filtered inputs; citations/source IDs; human approval.
- **Deployment:** local Docker Compose first; AWS EC2 + Docker API, private RDS and S3 is recommended but not provisioned or approved.
- **P1 safety:** `AGENTS_ENABLED=false`; no autonomous final findings, reports, competence decisions or certification decisions.

### 5.3 Core module boundaries

| Module | Owns | Key rule |
|---|---|---|
| Identity/Tenancy | users, organizations, memberships, roles, consultant grants | Default deny; no client-supplied tenant ID as authority |
| Domain/Criteria | domains, pack versions, criteria nodes, rights metadata, publish lifecycle | Published versions immutable; criteria linked by stable ID |
| Audit Programme/Execution | programmes, audits, scope, plans, assignments, checklist questions | Phase 1 audit party is FIRST only |
| Evidence | metadata, versions, provenance, links, storage access | Binary files private; every read/download authorized |
| Findings/CAPA | observations, proposed/approved findings, actions and verification | Human approval gates; CAPA owner cannot self-verify by default |
| Workflow/Approvals | state transitions, policies and approval records | Validate state + role in backend |
| Reporting | report draft, approved snapshot, issued version/checksum | Issued report immutable; corrections are revisions |
| AI Gateway | provider adapters, task contracts, prompt versions, source references, evaluations | No direct privileged writes; fail safely when unavailable |
| Events/Notifications/Observability | audit timeline, outbox, delivery status, logs/metrics | Safe logging, idempotent work and correlation IDs |

## 6. Primary audit workflow

```mermaid
flowchart TD
    A[Create audit programme] --> B[Create FIRST-party audit]
    B --> C[Select approved criteria pack version]
    C --> D[Define scope, objectives, sites & team]
    D --> E[Review and approve audit plan]
    E --> F[Generate/edit criterion-linked checklist]
    F --> G[Collect evidence and record provenance]
    G --> H{Evidence sufficient?}
    H -- No --> I[Request/collect more evidence]
    I --> G
    H -- Yes --> J[Auditor records observation / proposed finding]
    J --> K[Human reviewer evaluates and decides]
    K -->|Return for changes| J
    K -->|Approve| L[Compile report draft]
    L --> M[Authorized report review and issue]
    M --> N[Create/track CAPA where applicable]
    N --> O[Owner submits implementation evidence]
    O --> P[Separate authorized verifier checks effectiveness]
    P -->|Rework needed| N
    P -->|Effective / follow-up complete| Q[Close action under policy]
```

## 7. AI Copilot workflow

```mermaid
flowchart LR
    A[Authorized user requests Copilot task] --> B[Check tenant, role, task & content rights]
    B -->|Denied| X[Reject before model call]
    B -->|Allowed| C[Retrieve only authorized sources]
    C --> D[Provider-neutral AI Gateway]
    D --> E[Draft with source IDs, limits & uncertainty]
    E --> F[Persist AI run and suggestion trace]
    F --> G[Human reviews, edits, accepts or rejects]
    G --> H[Authoritative workflow service validates action]
    H --> I[Audit event records decision]
    J[AGENTS_ENABLED=false in P1] -. prevents execution .-> D
```

## 8. Team cadence

| Cadence | Meeting/check | Purpose |
|---|---|---|
| Monday | 30-minute planning | Confirm one-week goal, story owners, dependencies and acceptance tests. |
| Daily | 10–15 minute sync | Each member: done, next, blocked; blockers needing another member are assigned immediately. |
| Wednesday | Integration checkpoint | Merge early, run frontend/API/database integration, resolve contract mismatches. |
| Friday | Demo + review | Show working software, test evidence, risks and next-week decisions; update backlog and decision log. |
| Every PR | Peer review | At least one reviewer; backend/security changes reviewed by Member 3 or delegated security owner. |

## 9. Key architecture and product decisions

| Decision area | Required action |
|---|---|
| Must decide early | Angular 22 / Node 24 + NestJS; ORM (Prisma vs TypeORM); authentication provider/session model; ID convention; GitHub repo/branch rules. |
| Must decide before live data | Rights and AI-processing permissions for criteria; approved AI provider/data terms/region; privacy and retention policy; evidence scanning and access model. |
| Must decide before AWS pilot | AWS account/region/VPC and existing resources; EC2 + RDS + S3 vs bounded single-host pilot; budget; RTO/RPO; backup/restore owner; TLS/edge design. |
| Can remain deferred | Second-party UI, third-party certification-body workflows, autonomous agent execution, offline-first mobile, additional audit domains, ECS/Kubernetes, multi-region HA. |

## 10. Risk register

| Risk | Severity | Mitigation |
|---|---|---|
| Cross-tenant data exposure | Critical | Server-side tenant/object authorization on every endpoint, query, worker and file operation; automated negative tests. |
| Unlicensed ISO/standards content | High | Use rights-cleared or original content; record rights metadata; block AI use when permission is unknown/denied. |
| AI invents evidence or conclusions | High | Source IDs, insufficient-evidence state, evaluation dataset, human review, no direct write access to authoritative records. |
| Scope creep across P1/P2/P3 | High | Use feature entitlements enforced by backend; P2/P3 remain disabled and excluded from MVP acceptance. |
| Unclear ownership / integration conflicts | Medium | One DRI per module, typed OpenAPI contracts, short weekly integration review, PR review and shared Definition of Done. |
| Deployment assumptions not verified | High | Read-only AWS inventory first; do not assume DNS, VPC, services, credentials or production infrastructure exist. |
| Poor restore/rollback readiness | High | Versioned migrations, backup/restore drill, app rollback plan and expand/contract DB changes. |
| Insufficient auditor validation | Medium | Schedule audit SME review at checklist, findings, report and CAPA milestones; pilot with permissioned scenarios. |

## 11. Definition of Done

- [ ] Acceptance criteria are testable and demonstrated.
- [ ] Backend authorization and tenant scope are enforced server-side.
- [ ] Database migration is versioned and safely reversible/compatible where possible.
- [ ] Unit/integration tests pass; negative security test added for protected functionality.
- [ ] UI includes loading, empty, error, conflict and permission-denied states where applicable.
- [ ] Logs/events include safe correlation and actor/resource context without secrets or unnecessary sensitive data.
- [ ] Documentation/API contract is updated; PR reviewed and CI green.
- [ ] No Phase 2/3 functionality is accidentally enabled; AI output remains a draft until human action.

## 12. Release acceptance checklist

- [ ] Local frontend, API and MySQL run from documented commands.
- [ ] Migrations run cleanly on a fresh database; no manual schema drift.
- [ ] Consultant/client access is explicit and cross-tenant negative tests pass.
- [ ] Published criteria packs and issued reports are version-pinned and immutable.
- [ ] End-to-end FIRST-party audit: plan → checklist → evidence → reviewed finding → approved report → CAPA.
- [ ] AI suggestions show source references, uncertainty and review status; rights-denied sources never reach model.
- [ ] Manual workflow works with AI disabled or provider unavailable.
- [ ] Security, accessibility, regression and integration checks pass; unresolved risks are documented.
- [ ] Backup/restore and rollback runbooks are tested for the selected environment.
- [ ] Product owner, audit SME, security reviewer and technical owner approve pilot release.

## 13. Source alignment and scope guardrails

This plan follows the uploaded documents' greenfield baseline, proposed Angular/NestJS/MySQL stack, modular monolith, tenant isolation, rights-aware criteria packs, first-party ISO-first MVP, human-approved findings/reports, private evidence storage, provider-neutral Copilot in Phase 1, and governed Agentic AI in Phase 2. The documents explicitly leave several decisions open; this plan does not treat those recommendations as already approved or deployed. Time estimates are a proposed team-planning overlay.
