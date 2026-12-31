# AudiVerAI — Master Product Design Specification (PDS)

**Document ID:** AVAI-PDS-001  
**Version:** 1.0 — Proposed developer baseline  
**Date:** 25 October 2026  
**Status:** **DRAFT FOR PRODUCT OWNER, SOFTWARE ARCHITECT, SECURITY AND TECHNICAL APPROVAL**  
**Product:** AudiVerAI — AI-Powered Audit Automation & Assurance  
**Domain:** `audiverai.com` (reported registered; production DNS and software deployment not verified)  
**Official brand palette:** Azure `#00A5E9`; Deep Navy `#1C4475`  
**Audience:** Product Owner, Product Manager, UX/UI Designers, Angular Engineers, NestJS Engineers, Data Engineers, QA, Security, AWS/DevOps, AI Engineers, Professional Audit SMEs  
**Project classification:** **GREENFIELD**. No Audit360, Auditrai or AudiVerAI implementation, migrations, production services, health endpoints or operational history are presumed.

> **Supersession notice (14 December 2026):** This file is retained as a historical draft with its original content and provenance. Its greenfield classification, proposed technology choices, and architecture or scope assumptions are superseded where they conflict with the existing brownfield repository and the canonical [Overall Product Architecture & Engineering Baseline](architecture/overall-product-architecture-baseline.md). The [Product Development & Engineering Plan v1.0](product/overall-product-development-engineering-plan.md) is currently a working roadmap pending formal owner approval; it does not authorize implementation. The applicable approved requirement, SDD, story, acceptance criteria, and explicit owner authorization govern work. No other PDS content is promoted to approved by this notice.

> **Approval disclaimer:** The product owner has approved strategic direction for First → Second → Third party auditing; ISO-first with reusable non-ISO domain architecture; AI Copilot in Phase 1; Agentic AI in Phase 2. This document converts those directions into **proposed** implementation requirements. It does not imply code, AWS services, ISO-content licences or detailed technology choices have already been implemented or formally approved.

---

## 0. How to use this document

### 0.1 Scope tags

| Tag | Meaning | Development instruction |
|---|---|---|
| **P1-MUST** | Minimum Phase 1 functional/security obligation | Implement, test and validate before production release |
| **P1-SHOULD** | Strong recommendation for Phase 1, subject to MVP cost and capacity | Schedule after P1-MUST unless it is a blocker |
| **HOOK** | Minimal schema/API/event/policy capability needed to avoid expensive redesign | Design and test contract now; do not build future UX/business functionality |
| **P2** | Phase 2 second-party workflows and governed Agentic AI | Do **not** expose in Phase 1 |
| **P3** | Third-party certification-body workflows | Do **not** expose in Phase 1 |
| **FUTURE-DOMAIN** | AAA, Gender, Green and other specialized audits | Infrastructure hooks only; expert-validated packs later |
| **OPEN** | Requires explicit owner decision or external validation | Cannot be treated as approved |

Each requirement ID is stable; future revisions should add/change status rather than recycle IDs. An item labelled HOOK is *not* permission to build its entire future feature.

### 0.2 Source alignment and limits

1. **AudiVerAI — Audit Domain & Criteria Pack Engine for Phase 1:** The earlier agreed conversation specification defines audit domain independent of audit party; versioned and rights-controlled criteria packs; generic `criterion_id`; auditor-approved findings; and ADCP-01 through ADCP-12 acceptance goals. This PDS expands that design into schemas, UI, APIs and tests.
2. **AudiVerAI — Agentic AI Strategy for Phase 2:** The agreed direction is bounded multi-step agents for planning, evidence coordination and CAPA follow-up, with an approval gateway, tool registry, budgets, traces and kill switch. Phase 1 provides minimal supporting contracts; Phase 2 activates execution.
3. **AudiVerAI — Development, Deployment & Architecture Discussion Notes, v2.0 (11 October 2026):** Technology recommendations include Angular 22, Node.js 24 LTS, NestJS/TypeScript, MySQL 8.4, Nginx, Docker, AWS EC2, optional RDS/S3, GitHub CI/CD, and a modular monolith. Several choices remain proposed pending architecture/AWS confirmation.
4. **User item 4:** The source list provided a fourth numbered line with no associated document or requirement. **No fourth source is inferred.** Add any later input via change control.
5. **AudiVerAI features.docx:** Reinforces the foundation: checklist generation, evidence evaluation and traceability, human findings approval, CAPA, integrated audits, multi-client consultants, future mobile/offline and enterprise integration.

**Standards notice:** ISO 19011 is guidance for auditing management systems, not a blanket mandate to deploy AI. The full licensed 2026 standard text has not been furnished for clause-exact rule encoding. Requirements below are **proposed software features**, not quotations or representations that ISO mandates a particular user interface, scoring model or AI tool. Obtain applicable copyright/AI-use rights before incorporating protected standards into searchable product content or model workflows.

---

## 1. Vision, outcomes and commercial context

### 1.1 Product statement

**AudiVerAI is a human-governed, AI-powered audit execution and assurance SaaS.** It helps organizations and professional auditors plan, prepare, conduct, evidence, review and report first-party internal audits, and track corrective actions to verified improvement. It is architected for later second-party collaboration, third-party certification-body workflows and independent domain-specific audit packs.

**Public Phase 1 category:** AI-Powered ISO Internal Audit Automation.  
**Brand tagline:** *Audit Smarter. Assure Better.*  
**Long-term category:** AI-Powered Audit Automation & Assurance.

### 1.2 Customer segments

| Segment | Business buyer | Main user roles | Initial problem solved |
|---|---|---|---|
| Organization | Quality/IMS head, GM, management representative | Programme manager, lead auditor, auditor, process owner, reviewer, CAPA owner | Scattered plans/checklists/evidence; poor follow-up; fragmented audit records |
| Consultant or audit firm | Consultant owner/administrator | Consultant account admin, consulting lead auditor, authorized client participants | Repetitive preparation; reporting; controlled assignments across clients |
| Enterprise/multisite (later scale) | Corporate compliance/IMS | Regional managers, site admins, auditors | Standardized policies, centralized oversight and multi-site evidence |
| Supplier/buyer (P2) | Procurement/Supplier Quality | Buyer, supplier respondent, external auditor | Secure evidence exchange and assessments |
| Certification body (P3) | Certification-body management | Scheme manager, technical reviewer, authorized decision maker | Impartiality, competence and certification lifecycle governance |

**Phase 1 audit-party meaning:** A qualified external consultant performing an internal audit *on behalf of an organization* remains within a first-party programme. Party classification is not derived solely from whether the auditor is an employee.

### 1.3 Outcomes and proposed measurable pilot targets

These are **design targets, not claims of achieved performance**:

- At least 5 real, permissioned, end-to-end first-party audit pilots covering planning → evidence → reviewed findings → approved report → CAPA tracking.
- Zero known cross-tenant read/write leakage in release-blocking tests.
- Zero official audit findings/reports published without required human approval.
- 100% of published pack versions remain historically reproducible and unmodified.
- All AI-backed proposed findings carry source IDs or a conspicuous `INSUFFICIENT_EVIDENCE` state.
- Pilot measurements capture time-to-first-audit, report preparation time, source-citation quality and user satisfaction; no marketing performance claim until validated.

### 1.4 Product principles

1. **Evidence before conclusions.** Records, source provenance and audit criteria must accompany findings.
2. **Human authority.** AI drafts, summarizes or proposes; authorized professionals judge, approve and publish.
3. **Tenant isolation first.** Security is enforced by backend policy for API and background processing.
4. **Configuration over hardcoding.** Criteria, grading, report formats and workflow rules are versioned.
5. **Domain ≠ party.** Criteria domain and audit relationship model are separate.
6. **Right-sized complexity.** Modular monolith first, deliberate service extraction later.
7. **Standards rights compliance.** No illicit reproduction of ISO or other protected texts.
8. **Operational auditability.** Key changes, human decisions and AI suggestions have traceable records.
9. **Backwards-compatible evolution.** Stable IDs, expand/contract migrations, feature flags and contract tests.
10. **Truthful deployment status.** Nothing is asserted to exist until execution logs and test evidence verify it.

---

## 2. Scope and phase boundaries

### 2.1 Phase 1 required user-facing scope

- User identity, authenticated workspaces, organizations, memberships and scoped roles.
- Consultant-to-client organizational access without commingling client data.
- Audit domain registry, ISO criteria pack import/validation/review/publish with rights metadata.
- Programme management, audit scheduling, scope, criteria selection, assignments and plans.
- Checklist and audit-question creation, human edit/review and criteria traceability.
- Authorized evidence collection, metadata, secure file storage, versioning and evidence references.
- Auditor observations, proposed findings, reviewer-approved findings, controlled audit conclusions.
- Report generation, review, issue and immutable released report versions.
- Corrective action ownership, due dates, evidence of implementation and human effectiveness verification.
- AI Copilot for **draft assistance only**, gated by rights, citations and human approval.
- Basic competence records and assignment suitability prompts, not auto-qualification.
- Audit history, application logs, notification events, secure exports and basic dashboards.
- Operational readiness: private storage, observability, backups and restore testing.

### 2.2 Deliberately out of Phase 1

- Supplier-facing external evidence portal, automated supplier scoring and second-party commercial features (**P2**).
- Multi-step autonomous production agents, unattended outbound mail, cross-company tool actions (**P2**).
- Certification applications, stage 1/2, independent certification decisions, certificate issuance and surveillance schedules (**P3**).
- Full Academic & Administrative Audit, Gender Audit, Green Audit or criteria marketplace (**FUTURE-DOMAIN**).
- Fully autonomous nonconformity declarations, final auditor qualification, legal/compliance conclusions, audit report issuance or certification decisions (**never without an authorized human**).
- Unbounded customer-data model training, unlicensed standard reproduction, public storage of evidence.
- Native mobile apps, offline-first sync, multi-region active-active infrastructure, complex microservices unless a separate business case approves them.

### 2.3 Future feature activation matrix

| Capability | P1 | P2 | P3 / Later |
|---|---|---|---|
| FIRST-party audits | **Active** | Reuse | Reuse |
| SECOND-party audits | HOOK only | **Activate** | Reuse |
| THIRD-party governed audits | HOOK only | HOOK | **Activate with scheme-specific controls** |
| ISO audit packs | **Active, rights-cleared** | Extend | Extend |
| Non-ISO packs | Generic model only | Pilot if independently approved | Expand after validation |
| AI assistant | **Draft/analysis with review** | Reuse | Reuse with stricter policies |
| Agent tool execution | Tool/approval/event interfaces only | **Governed execution** | Scheme-constrained execution |
| Auditor competence | Basic records/review | Assessment and monitored assignment | Formal scheme/sector authorizations |
| Inter-org evidence sharing | No general sharing | Approved scoped grants | Tighter certification boundaries |

---

## 3. Actors, identity, authorization and tenancy

### 3.1 Logical actors (roles are tenant-scoped unless indicated)

| Role | Responsibilities | Restrictions |
|---|---|---|
| Platform Super Admin | Operational tenant lifecycle, system health, emergency support access | No routine unrestricted client evidence access; time-limited break-glass only |
| Organization Owner/Admin | Manage organization, users, local roles and entitlements | Cannot cross tenant boundary |
| Audit Programme Manager | Set programme, risk priorities, audits, assignments, review workflows | No implied authority to approve own findings unless policy allows |
| Lead Auditor | Conduct audit, assign audit tasks, review evidence and propose/consolidate findings | Cannot override independent review gates |
| Auditor | Perform assigned audit tasks, add evidence/observations, draft findings | Cannot approve own findings if separation is configured |
| Auditee / Process Owner | Respond to requests, view assigned items, upload permitted evidence | Cannot edit auditor findings or see unassigned audits |
| Findings Reviewer / Report Approver | Review and approve official findings/reports per policy | Must hold explicit authorization and prevent invalid self-approval |
| CAPA Owner | Plan/implement corrective actions, submit evidence | Cannot independently mark effectiveness verified |
| Competence Evaluator | Review competence evidence and approve status for a defined scope | Cannot bypass criteria or authorize outside permitted scope |
| Consultant Workspace Admin | Administer consultancy staff/client memberships | No blanket right to transfer/share client records |
| Viewer / Management | Read authorized released reports and dashboards | No write/approval rights |
| Agent Service Principal (reserved) | Execute strictly scoped actions **only when P2 is enabled** | Never broader than delegated scope; bounded action catalog |

### 3.2 Multi-tenant policy

- **P1-MUST ID-001:** Each protected object must resolve to a primary owning tenant (or a separately enforced relationship). API filters, workers, object storage paths and database queries enforce that scope.
- **P1-MUST ID-002:** Cross-client consultant access exists only through explicit `organization_membership` / `client_engagement` grants with role, validity, audit scope and expiry.
- **P1-MUST ID-003:** Default deny. Explicit `permission`, `resource`, `action`, `scope` checks enforced in NestJS guards/services and for queued tasks.
- **P1-MUST ID-004:** Require least-privilege access and record membership/role changes.
- **P1-MUST ID-005:** MFA for privileged administrators; OIDC/OAuth-based sign-in is recommended. Final identity provider is OPEN.
- **P1-MUST ID-006:** Never infer access from arbitrary user-controlled URL tenant IDs; verify active membership and object-level authorization.
- **HOOK ID-007:** Future sharing grants specify provider, recipient organization, allowed evidence IDs, purpose, expiry and audit-party policy; disabled in Phase 1.

### 3.3 Permission matrix (minimum)

Legend: `C` create, `R` read, `U` update, `A` authorize/approve, `—` denied; all permissions still depend on membership, assignment and workflow state.

| Resource | Org Admin | Programme Manager | Lead Auditor | Auditor | Auditee | Report Approver | CAPA Owner |
|---|---|---|---|---|---|---|---|
| Tenant users / roles | CRU | R (scoped) | — | — | — | — | — |
| Audit programme | R | CRU | R | R assigned | — | R | — |
| Audit plan | R | CRUA | CRU assigned | R assigned | R relevant | R | — |
| Criteria published pack | R | R | R | R | R assigned | R | R relevant |
| Evidence | R by policy | R by policy | CRU assigned | CRU assigned | C/R assigned | R by assignment | C/R relevant |
| Draft findings | R by policy | R by policy | CRU assigned | CRU assigned | R shared | R assigned | R relevant |
| Approve finding | Only if separately authorized | As explicitly granted | Not by default for own draft | — | — | A | — |
| Issued audit report | R by policy | R | R assigned | R assigned | R permitted | A issue | R relevant |
| CAPA action | R | R | R relevant | R relevant | R relevant | R relevant | CRU assigned |
| Effectiveness verification | Only by qualified assigned reviewer | A if authorized | A if authorized and independent as required | — | — | A if authorized | — |

**Authorization logic must be tested with non-admin users and against adversarial tenant/resource IDs.** Organization administrators are not automatically audit report approvers.

---

## 4. Reference architecture and module boundaries

### 4.1 Proposed stack (approval pending where indicated)

| Layer | Target | Notes |
|---|---|---|
| UI | **Angular 22 + TypeScript** | Architecture v2.0 recommendation; owner approval OPEN |
| Design system | Angular-based accessible components, custom tokens | Freeze brand `#00A5E9`, `#1C4475`; WCAG AA targets |
| API | **Node.js 24 LTS + NestJS/TypeScript** | One modular monolith, `/api/v1` endpoints |
| Data | **MySQL 8.4** | Relational ownership, versioned migrations; ORM choice OPEN (Prisma/TypeORM) |
| Files | **Private Amazon S3** recommended | Binary evidence, controlled object access |
| Local | **Docker Compose** | MySQL container, optional API container; Windows root `D:\AudiVerAI` |
| Edge | **Nginx** | Static Angular hosting and reverse proxy where applicable |
| Production | **EC2 + Docker API, RDS MySQL and S3** recommended | Actual AWS inventory and cost decision OPEN |
| CI/CD | **GitHub** PR/build/test/deploy | Immutable images, reviewed deployments |
| AI | Provider-neutral **AI Gateway** | Provider/model procurement and data terms OPEN |
| Async work | DB outbox + bounded worker; SQS only where useful | No premature event-bus complexity |

### 4.2 Logical runtime view

```text
Browser (Angular)
   | HTTPS, OIDC-authenticated session
   v
Nginx / Web Edge
   | /api/v1
   v
NestJS API — Modular Monolith
   |-- Identity & Tenancy        |-- Audit Programme & Audits
   |-- Audit Domain & Criteria  |-- Checklist & Procedures
   |-- Evidence                 |-- Findings & CAPA
   |-- Competence               |-- Reports
   |-- Workflow/Approvals       |-- Audit Events
   |-- Notifications            |-- AI Gateway (human controlled)
   |-- Feature Flags / Entitlements / Observability
   |
   +--> MySQL 8.4 (relational records)
   +--> Private S3 (binary evidence/reports)
   +--> Approved AI Provider (rights-checked task context)
   +--> Optional queued worker for scanning/extraction/jobs
```

### 4.3 Module ownership and integration rules

| Module | Owns | Does not own |
|---|---|---|
| Identity/Tenancy | Users, memberships, roles, org relationships | ISO criteria or audit findings |
| Domain/Criteria | Domains, criteria packs/versions/nodes, publishing, rights | Actual evidence assessment decisions |
| Audit Programme | Programmes, objectives, approved scheduling | Certification decisions |
| Audit Execution | Audits, participants, plan, questions, observations | Shared raw evidence binary storage |
| Evidence | Evidence metadata, versions, source/provenance and secure access | Human finding approval |
| Findings/CAPA | Findings, actions, effectiveness records | Standards licensed content |
| Workflow/Approvals | State transitions, authorization policies, approvals | Business decision recommendations |
| Competence | Skills, evidence, evaluations and authorizations | Auto-qualification by AI |
| Reporting | Versioned assembled reports, signatures/approval snapshots | Editing released source evidence |
| AI Gateway | Provider adapters, prompt/version registry, citations and evaluation | Direct privileged DB writes |
| Notifications | Templates, queued delivery and delivery status | Autonomous mass email in P1 |
| Audit Events | Change timeline and security/business events | Secret storage |

All cross-module calls go through typed application services/events rather than direct imports of another module's private tables. Avoid circular services and duplicated ownership.

### 4.4 Local and server directories

```text
D:\AudiVerAI\
  AudiVerAI-frontend\
  AudiVerAI-backend\
  database\migrations\
  infrastructure\docker\
  infrastructure\nginx\
  infrastructure\aws\
  ai\prompts\
  ai\evaluations\
  docs\product\
  docs\architecture\
  docs\decisions\
  tests\
  compose.yaml
  .env.example
  README.md
```

The files/directories above are **target structure**, not current-state evidence.

---

## 5. Domain & Criteria Pack Engine — detailed specification

### 5.1 Key definitions

- **Audit Domain:** broad specialization (`ISO_MANAGEMENT_SYSTEMS`, `HIGHER_EDUCATION`, etc.). Domain is not equivalent to audit party.
- **Criteria Pack:** controlled collection of audit criteria, applicability, rubrics, approved question patterns and report configuration.
- **Pack Version:** immutable published snapshot; drafts can change until approved and released.
- **Criterion:** stable node in pack's hierarchy with local key, parent relation, order, labels, authorized content references and evaluation metadata. ISO clause number is optional contextual metadata, never a universal primary key.
- **Audit Party:** `FIRST`, `SECOND`, `THIRD`; P1 only activates `FIRST`.
- **Audit Assignment:** instance binds an audit to exact published pack version(s), selected criterion IDs, programme, participating organizations, review policy and team.

### 5.2 Requirements matrix

| Req ID | Priority | Requirement | Acceptance evidence |
|---|---|---|---|
| ADCP-01 | P1-MUST | Create/maintain audit domains with stable IDs and active/deferred state | Unauthorized change denied; duplicate key rejected |
| ADCP-02 | P1-MUST | Create pack draft with owner, domain, edition, applicability, source and rights metadata | Incomplete mandatory metadata rejected |
| ADCP-03 | P1-MUST | Import hierarchical criteria with unique keys and no cycles | Preview identifies duplicates, orphan parents and cycles |
| ADCP-04 | P1-MUST | Draft → Review → Approve → Publish immutable pack version | Published rows cannot be edited; new version required |
| ADCP-05 | P1-MUST | Pin released pack version(s) and criteria selection to an audit | Completed audit reproduces original criteria after later pack publication |
| ADCP-06 | P1-MUST | Create questions linked to `criterion_id` and editable by auditor | Every generated draft identifies its source criterion |
| ADCP-07 | P1-MUST | Link and authorize evidence by tenant/audit/criterion | Cross-tenant read/download denied |
| ADCP-08 | P1-MUST | Approved findings link to criteria and evidence or explicit justified exception | Evidence references validated; missing evidence surfaced |
| ADCP-09 | P1-MUST | Pack/audit workflow policy validates role and state transition | Forbidden transition returns authorization error |
| ADCP-10 | P1-MUST | Historic integrity across edition changes | Old reports retain pinned version/criterion snapshot |
| ADCP-11 | P1-MUST | Cross-tenant pack/evidence security and bounded common catalog visibility | Public pack metadata separate from tenant private content |
| ADCP-12 | P1-MUST | Gate unreleased parties/domains by server-side entitlement | P2/P3 API calls rejected even if UI is manipulated |
| ADCP-13 | P1-MUST | Rights control for criteria text and AI-use permissions | Deny AI retrieval for `AI_USE_DENIED` content |
| ADCP-14 | P1-SHOULD | Compare drafts and published versions | Human-readable diffs include newly added/changed/retired criteria |
| ADCP-15 | HOOK | Criteria-to-criteria crosswalk relationships | Generic mapping table and compatible API ID reserved |
| ADCP-16 | HOOK | Independent audit scoring/rubric pack rules | Generic rubric version reference; no universal grades |
| ADCP-17 | HOOK | Specialized domain-level evidence privacy | Evidence-policy ID and evaluation hook, specialized workflow disabled |

### 5.3 Pack version lifecycle

```text
DRAFT -> IN_REVIEW -> APPROVED -> PUBLISHED -> RETIRED
  ^          |
  +-- CHANGES_REQUESTED
```

- `PUBLISHED` means immutable and selectable for new audits while active.
- `RETIRED` means unavailable for new audits unless an administrator authorizes historical reuse under policy; existing audits remain unchanged.
- `CHANGES_REQUESTED` returns the draft to its editor without mutating the currently released version.
- A pack publish must be atomic and audited; `pack_version_id` and criterion IDs are fixed for the published snapshot.
- Rights metadata is checked both at publish time and **at point of AI use**, because permissions may expire or be revoked.

### 5.4 Criteria import contract

**Initial supported format:** UTF-8 CSV or structured JSON; spreadsheet/XLSX importer can follow if separately approved. The UI must offer `Download Template → Upload → Validate → Preview → Approve → Publish`.

Minimal import columns:

| Column | Required | Validation |
|---|---|---|
| `criterion_key` | Yes | Unique within draft/version, nonblank |
| `parent_key` | No | Must refer to existing node or be blank; no cycles |
| `criterion_title` | Yes | Length and Unicode validation |
| `criterion_description` | Conditional | Only if rights permit reproduction; otherwise licensed source pointer |
| `source_reference` | Yes | Edition/reference in source catalog |
| `sort_order` | Yes | Deterministic sibling order |
| `evidence_guidance` | Optional | Original authored text or licensed as appropriate |
| `question_template` | Optional | Versioned, reviewer-approved and rights-cleared |
| `applicability_rule` | Optional | Structured expression from approved schema, not arbitrary JS/SQL |
| `evaluation_rubric_key` | Optional | Must resolve to an approved rubric version |

**Import validation:** parse errors; types; duplicate keys; orphan/circular parents; missing applicability; unsupported criteria licence; repeated source identifiers; prohibited tags/scripts; oversized files. Dry run makes **no persistent published changes**.

### 5.5 Criteria rights and AI permissions

Required rights fields: `rights_owner`, `source_name`, `edition`, `license_reference`, `license_status`, `reproduction_allowed`, `ai_processing_allowed`, `redistribution_allowed`, `valid_from`, `valid_until`, `approved_by`, `approved_at`, `restrictions_json`.

If rights status is unknown, the safe default is **do not reproduce or send protected content to a model**. The platform may store bibliographic identifiers and separately authored, rights-cleared audit methods. A customer upload does not automatically establish permission to redistribute or use content for AI processing.

---

## 6. Core audit workflows and functional specifications

### 6.1 Audit programme

| ID | Priority | Requirement |
|---|---|---|
| AUD-001 | P1-MUST | Create programme with name, organization, period, objectives, responsible manager and version/status. |
| AUD-002 | P1-MUST | Assign constituent audits; display draft/planned/in-progress/completed status and responsible owners. |
| AUD-003 | P1-MUST | Configure processes/functions, sites, risk context and coverage rationale. |
| AUD-004 | P1-SHOULD | Identify recurring auditable areas and prior open findings for planner consideration. |

### 6.2 Audit engagement

| ID | Priority | Requirement |
|---|---|---|
| AUD-010 | P1-MUST | Create audit with `audit_party=FIRST`, domain, owning/host org, auditee org, provider org, location, scope, objective, criteria pack versions and owner. |
| AUD-011 | P1-MUST | Assign lead auditor, auditors, auditee contacts and approvers based on membership and competence evidence. |
| AUD-012 | P1-MUST | Maintain an audit plan with schedule, process, participant, criteria and methods. |
| AUD-013 | P1-MUST | Enforce required fields and valid state transitions. |
| AUD-014 | P1-MUST | Preserve scope revisions with justification and approvals after plan approval. |
| AUD-015 | P1-SHOULD | Clone permitted plan/checklist as a **new** audit without copying client confidential evidence accidentally. |

### 6.3 Checklist and audit question preparation

| ID | Priority | Requirement |
|---|---|---|
| CHK-001 | P1-MUST | Generate manual checklist from selected immutable criterion IDs and question templates. |
| CHK-002 | P1-MUST | AI may draft supplemental questions from authorized criteria; label draft and record sources. |
| CHK-003 | P1-MUST | Auditor edits, adds sampling intent, marks planned questions approved for use. |
| CHK-004 | P1-MUST | Question responses support notes, attachments, evaluator identity and time, not auto-finding from checkbox state. |
| CHK-005 | P1-SHOULD | Sort/filter by process, criterion, owner and pending evidence. |

### 6.4 Evidence handling

| ID | Priority | Requirement |
|---|---|---|
| EVD-001 | P1-MUST | Upload authorized evidence to private storage after content type, size, user scope and malware policies are checked. |
| EVD-002 | P1-MUST | Generate stable evidence ID, object key, checksum, owner, upload time and version. |
| EVD-003 | P1-MUST | Link evidence to one/more criteria, audit questions and observations without duplicating binary files. |
| EVD-004 | P1-MUST | Allow notes on relevance, reliability and limitations, clearly identified as auditor evaluation. |
| EVD-005 | P1-MUST | Preserve provenance and activity timeline for updates/exports/approvals. |
| EVD-006 | P1-MUST | Deny downloads without object-level authorization; signed URLs short-lived, bounded and issued server-side. |
| EVD-007 | P1-SHOULD | Safe text extraction and searchable extracted representation, only where access rights permit; isolate parser and treat extracted document content as untrusted. |
| EVD-008 | HOOK | External evidence-sharing grant with scope, expiry and revocation, inactive in P1. |

### 6.5 Findings and conclusions

| ID | Priority | Requirement |
|---|---|---|
| FND-001 | P1-MUST | Separate `OBSERVATION_DRAFT`, `FINDING_PROPOSED`, `FINDING_APPROVED`, `FINDING_ISSUED`. |
| FND-002 | P1-MUST | Record applicable criterion reference, statement of condition, identified evidence, evaluation rationale and proposed classification. |
| FND-003 | P1-MUST | Classification options configured by approved pack/policy; never claim ISO defines a universal major/minor classification for all audits. |
| FND-004 | P1-MUST | AI suggestions are visually and structurally distinguished from auditor findings. |
| FND-005 | P1-MUST | Required independent reviewer/approver policy enforced by backend; self-approval policy explicit. |
| FND-006 | P1-MUST | Once issued, correction uses controlled revision/amendment, not silent mutation. |
| FND-007 | P1-SHOULD | Duplicate/recurrence suggestions based on authorized audit history, always human-reviewed. |

### 6.6 Reports

| ID | Priority | Requirement |
|---|---|---|
| RPT-001 | P1-MUST | Compile from version-pinned plan, criteria, reviewed findings, evidence references and audit context. |
| RPT-002 | P1-MUST | Preview and require authorized approval before issuing official PDF/report package. |
| RPT-003 | P1-MUST | Issued report snapshot immutable; store version, issue date, approver, checksum, template version and audit reference. |
| RPT-004 | P1-MUST | Distinguish draft copy from issued report and show revision history. |
| RPT-005 | P1-SHOULD | Configurable corporate header/logo, approved disclaimer and export options. |

### 6.7 CAPA and improvement

| ID | Priority | Requirement |
|---|---|---|
| CAP-001 | P1-MUST | Create corrective action linked to approved finding, responsible owner and due date. |
| CAP-002 | P1-MUST | Record correction, root-cause assessment, planned actions, status and submitted implementation evidence. |
| CAP-003 | P1-MUST | CAPA owner cannot independently certify action effectiveness; separate authorized verification status. |
| CAP-004 | P1-MUST | Keep rejected/returned actions and rationale with history. |
| CAP-005 | P1-SHOULD | Scheduled notifications for approaching/overdue milestones, with opt-in policy and no AI autonomous messaging in P1. |
| CAP-006 | HOOK | Governed CAPA Follow-up Agent action/event contracts for P2. |

### 6.8 Auditor competence

| ID | Priority | Requirement |
|---|---|---|
| CMP-001 | P1-MUST | Profile standards, sectors, experience, education, training, declared independence and document references. |
| CMP-002 | P1-MUST | Maintain competence criteria by role/domain/version; allow human evaluator record and signed decision. |
| CMP-003 | P1-MUST | Assignment screen identifies missing, expired or unverified competence; do not silently authorize. |
| CMP-004 | P1-MUST | Distinguish `EVIDENCE_COLLECTED`, `EVALUATED`, `AUTHORIZED` with scope, validity and approving authority. |
| CMP-005 | P1-SHOULD | Optional knowledge/practical assessment evidence repository; no universal pass mark. |
| CMP-006 | P2 | AI-assisted practical performance assessment with consent, bias validation and appeals. |
| CMP-007 | P3 | Certification scheme and technical-sector-specific competence authorization. |

---

## 7. State machines and lifecycle guards

### 7.1 Audit lifecycle

```text
DRAFT -> PLANNED -> APPROVED -> IN_PROGRESS -> FIELDWORK_COMPLETE
                                           -> UNDER_REVIEW -> REPORT_APPROVED
                                           -> REPORT_ISSUED -> CLOSED
```

Allow `CANCELLED` from authorized non-final states with reason. `CLOSED` may reopen **only through controlled amendment/follow-up audit workflow**, not record rewriting.

| Transition | Preconditions | Authorization |
|---|---|---|
| DRAFT → PLANNED | scope, objective, pack/version and team valid | Programme manager / lead auditor |
| PLANNED → APPROVED | plan review satisfied, conflicts checked | Assigned plan approver |
| APPROVED → IN_PROGRESS | audit schedule and scope active | Lead auditor |
| IN_PROGRESS → FIELDWORK_COMPLETE | outstanding evidence gaps acknowledged | Lead auditor |
| FIELDWORK_COMPLETE → UNDER_REVIEW | draft findings assembled | Lead auditor |
| UNDER_REVIEW → REPORT_APPROVED | reviewer requirements met, issues resolved | Report approver |
| REPORT_APPROVED → REPORT_ISSUED | immutable artifact generated and checksum stored | Authorized issuer |
| REPORT_ISSUED → CLOSED | follow-up plan defined/linked; closures policy checked | Programme manager / authorized approver |

**Important:** CAPA can remain open after audit report issue or audit closure where policy permits. Audit closure is not equivalent to CAPA effectiveness closure.

### 7.2 Finding lifecycle

`DRAFT → PROPOSED → UNDER_REVIEW → APPROVED → ISSUED`; `RETURNED` loops to `DRAFT` with review comments. `WITHDRAWN` retains reason and audit event. AI suggestions are separate records, not automatically promoted to `PROPOSED`.

### 7.3 CAPA lifecycle

`OPEN → ACTION_PLANNED → IMPLEMENTING → EVIDENCE_SUBMITTED → UNDER_VERIFICATION → EFFECTIVE/CLOSED`; for failure: `UNDER_VERIFICATION → REWORK_REQUIRED → IMPLEMENTING`. Approved policies may distinguish correction, corrective action and effectiveness, with separate status fields where necessary.

### 7.4 Concurrency and historical protection

- Use optimistic lock (`row_version` or equivalent) on mutable audit/pack/CAPA aggregates; conflict returns `409`.
- Every publish/approve/issue operation runs transactionally with an audit event and snapshot.
- No hard delete of published packs, issued reports or approvals from normal user workflows.
- Soft deletion for eligible drafts only, with defined retention/deletion policies.

---

## 8. Data design — logical entity and contract specification

### 8.1 ID, time and reference conventions

- Internal primary keys: ULID/UUID (decision OPEN, adopt one consistently). Human-visible numbers separate (`AUD-2026-00001`).
- UTC timestamps stored in DB; user's timezone displayed in UI. Preserve original timezone for scheduled commitments where necessary.
- Foreign keys enforced where supported. Composite indexes on `(tenant_id, status)`, `(tenant_id, audit_id)` and high-volume query patterns.
- Sensitive data redacted in logs. Encrypt files in private S3 and DB storage via approved AWS strategy.
- `created_at`, `created_by`, `updated_at`, `updated_by`, `row_version` standard on mutable business records.
- Snapshot metadata on every approved/published record.

### 8.2 Core entities

| Entity | Key fields (illustrative, not physical DDL) | Important rule |
|---|---|---|
| `organizations` | `id`, `legal_name`, `type`, `status`, `country`, `parent_org_id` | No cross-tenant inheritance by default |
| `users` | `id`, `identity_subject`, `display_name`, `status` | Authentication separated from membership |
| `organization_memberships` | `id`, `org_id`, `user_id`, `role_id`, `valid_from/to` | Object access requires valid membership |
| `consultant_engagements` | `id`, `consultant_org_id`, `client_org_id`, `scope`, `expiry` | Restricted explicit client relationship |
| `audit_domains` | `id`, `key`, `label`, `state` | Only ISO active in P1 |
| `criteria_packs` | `id`, `domain_id`, `owner_id`, `name`, `rights_record_id` | Pack logical container |
| `criteria_pack_versions` | `id`, `pack_id`, `semver`, `state`, `published_at`, `hash` | Published version immutable |
| `criteria_nodes` | `id`, `pack_version_id`, `criterion_key`, `parent_id`, `title`, `source_ref` | Unique `(pack_version_id, criterion_key)` |
| `criteria_rights` | `id`, `source`, `edition`, `license_status`, `ai_allowed`, `valid_until` | Rights checked during AI request |
| `assessment_rubrics` | `id`, `version`, `domain_id`, `policy` | No hardcoded common scoring |
| `audit_programmes` | `id`, `tenant_id`, `title`, `period`, `owner`, `status` | Tenant-scoped |
| `audits` | `id`, `tenant_id`, `audit_party`, `domain_id`, `programme_id`, `workflow_policy_id`, `status` | Phase 1 party must FIRST |
| `audit_org_relationships` | `audit_id`, `org_id`, `relationship_type` | OWNER/AUDITEE/PROVIDER modeled separately |
| `audit_criteria_bindings` | `audit_id`, `pack_version_id`, `criterion_id`, `applicability` | Immutable reference after report issued |
| `audit_assignments` | `audit_id`, `user_id`, `role`, `competence_review_id`, `scope` | Auth and competence checks |
| `audit_plans` | `id`, `audit_id`, `revision`, `schedule_json`, `approval_id` | Approved plan changes versioned |
| `audit_questions` | `id`, `audit_id`, `criterion_id`, `text`, `origin`, `review_state` | AI origin clearly labelled |
| `audit_evidence` | `id`, `tenant_id`, `audit_id`, `source_kind`, `status`, `object_key` | Storage metadata only; never public bucket |
| `evidence_versions` | `id`, `evidence_id`, `version`, `checksum`, `object_version`, `uploaded_by` | Immutable old versions |
| `evidence_links` | `evidence_version_id`, `criterion_id`, `question_id`, `finding_id` | Non-null target validation |
| `audit_observations` | `id`, `audit_id`, `author_id`, `text`, `state` | Observation distinct from conclusion |
| `audit_findings` | `id`, `audit_id`, `criterion_id`, `classification`, `state`, `approval_id` | Criteria/evidence and approval traced |
| `capa_actions` | `id`, `finding_id`, `owner_id`, `due_at`, `status`, `verification_id` | Human effectiveness verification |
| `approvals` | `id`, `resource_type/id`, `policy_version`, `actor_id`, `decision`, `at` | Explicit and immutable approval events |
| `report_versions` | `id`, `audit_id`, `revision`, `checksum`, `storage_key`, `issued_at` | Immutable issued artifacts |
| `competence_profiles` | `id`, `user_id`, `domain_id`, `scope` | Scope and expiry specific |
| `competence_evaluations` | `id`, `profile_id`, `criteria_version`, `evaluator_id`, `decision` | Human evaluator |
| `audit_events` | `id`, `tenant_id`, `aggregate_type/id`, `actor`, `event_type`, `at`, `payload_hash` | Append-only by application contract |
| `notification_outbox` | `id`, `tenant_id`, `template`, `target`, `state`, `idempotency_key` | Prevent duplicate email jobs |
| `ai_runs` | `id`, `tenant_id`, `initiator_id`, `task_type`, `model`, `prompt_version`, `status` | Citation and evaluation trace |
| `ai_suggestions` | `id`, `ai_run_id`, `output_type`, `source_ids`, `review_status` | Never auto-final |
| `feature_entitlements` | `tenant_id`, `feature_key`, `state`, `effective_at` | Server-enforced flags |
| `agent_action_contracts` | `id`, `action_key`, `schema_version`, `risk_class` | P1 HOOK only; execution disabled |

### 8.3 Relationships and cardinalities

- One `organization` has many `organization_memberships`, `audit_programmes` and tenant-owned audits.
- One `criteria_pack` has many `criteria_pack_versions`; one version has many `criteria_nodes`.
- One `audit` has one audit party, one domain, many pinned criteria bindings, many assignments/questions/evidence/findings/reports.
- One `evidence` may have many immutable versions, and a version may be linked to multiple criteria and findings **within authorized scope**.
- One finding may have many corrective actions; one action may have many implementation/verification records.
- A separate `audit_org_relationships` table supports multiple participating organizations without replacing party-specific governance.
- Outbox and event records store stable aggregate identities, safe idempotency keys and UTC timestamps.

### 8.4 Example audit payload (illustrative)

```json
{
  "audit_id": "01JEXAMPLEAUDIT000000000001",
  "tenant_id": "ORG-001",
  "audit_party": "FIRST",
  "audit_domain": "ISO_MANAGEMENT_SYSTEMS",
  "audit_type": "INTERNAL",
  "audit_owner_org_id": "ORG-001",
  "auditee_org_id": "ORG-001",
  "audit_provider_org_id": "CONSULTANT-009",
  "criteria_pack_version_ids": ["CPV-ISO-QMS-DEMO-001"],
  "workflow_policy_version_id": "WF-FIRST-V1",
  "status": "DRAFT"
}
```

**Example only:** A consultant providing a first-party audit does not change `audit_party` to THIRD. The example `CPV-ISO-QMS-DEMO-001` is not a claim that a licensed ISO pack exists.

---

## 9. API architecture and contracts

### 9.1 Protocol baseline

- Versioned REST under `/api/v1/`, JSON API bodies and documented OpenAPI 3.x schema; exact RFC-style error envelope below.
- Access token/session validated on server, authorization on each resource, correlation ID carried through logs.
- Consistent pagination `page_size` + cursor for large collections; do not rely solely on unbounded list endpoints.
- Idempotency keys mandatory for publish/issue/send/agent action operations.
- Use `409 CONFLICT` for version mismatch; `403` for denied scope; `422` for business validation; `429` for quota/budget.
- API DTOs and generated Angular typed client from reviewed OpenAPI contracts where practical.

### 9.2 Proposed Phase 1 endpoint catalog

| Method | Endpoint | Purpose | Permission |
|---|---|---|---|
| `GET` | `/api/v1/me` | identity, memberships, entitlements | Authenticated |
| `GET/POST` | `/api/v1/organizations` | list accessible/create approved tenant | Scoped admin |
| `GET/POST` | `/api/v1/organizations/{orgId}/memberships` | manage tenant memberships | Org admin |
| `GET` | `/api/v1/audit-domains` | active domains | Authenticated + entitlement |
| `GET/POST` | `/api/v1/criteria-packs` | list/create pack draft | Criteria manager |
| `POST` | `/api/v1/criteria-packs/{id}/versions/{versionId}/validate` | validate pack/import | Criteria manager |
| `POST` | `/api/v1/criteria-packs/{id}/versions/{versionId}/submit-review` | submit pack review | Pack editor |
| `POST` | `/api/v1/criteria-packs/{id}/versions/{versionId}/publish` | approved publish | Criteria approver |
| `GET/POST` | `/api/v1/audit-programmes` | programme management | Programme manager |
| `GET/POST` | `/api/v1/audits` | list/create scoped audit | Programme manager / lead |
| `GET/PATCH` | `/api/v1/audits/{id}` | audit details/update draft | Assigned role |
| `POST` | `/api/v1/audits/{id}/transitions` | policy-checked state change | State-dependent |
| `GET/POST` | `/api/v1/audits/{id}/questions` | checklist/questions | Auditor/lead |
| `POST` | `/api/v1/evidence/upload-intents` | authorized S3 upload intent | Assigned uploader |
| `POST` | `/api/v1/evidence/{id}/complete-upload` | confirm validated object | Assigned uploader |
| `GET` | `/api/v1/evidence/{id}/download-intent` | authorized time-limited download | Authorized viewer |
| `GET/POST` | `/api/v1/audits/{id}/findings` | findings draft/review | Assigned auditors |
| `POST` | `/api/v1/findings/{id}/decisions` | review/approve/return | Assigned reviewer |
| `POST` | `/api/v1/audits/{id}/reports/generate-draft` | assemble draft report | Lead/issuer |
| `POST` | `/api/v1/audits/{id}/reports/issue` | approved immutable issue | Authorized issuer |
| `GET/POST` | `/api/v1/capa-actions` | CAPA tracking | Scoped users |
| `POST` | `/api/v1/capa-actions/{id}/verify` | review effectiveness | Authorized verifier |
| `GET/POST` | `/api/v1/competence-profiles` | competence evidence | Authorized profile/evaluator |
| `POST` | `/api/v1/ai/copilot/drafts` | request approved AI task | Authorized task initiator |
| `POST` | `/api/v1/ai/suggestions/{id}/review` | accept/reject/modify AI draft | Assigned human reviewer |
| `GET` | `/api/v1/audits/{id}/timeline` | audit and approval history | Authorized reader |
| `GET` | `/health/live` | process liveness | Operations policy |
| `GET` | `/health/ready` | dependency readiness | Restricted operations |

Do **not** implement unlisted public write APIs to agent tools in P1.

### 9.3 Example request/response: Create audit

```http
POST /api/v1/audits
Idempotency-Key: 3c2f01de-66e2-4790-993b-4f8fbc5e0001
Content-Type: application/json
```

```json
{
  "programme_id": "PRG-0001",
  "audit_party": "FIRST",
  "domain_key": "ISO_MANAGEMENT_SYSTEMS",
  "title": "Purchasing process internal audit",
  "scope": "Purchasing and supplier evaluation processes",
  "criteria_pack_version_ids": ["PACK-VERSION-APPROVED-001"],
  "auditee_org_id": "ORG-001",
  "audit_provider_org_id": "ORG-001"
}
```

```json
{
  "data": {
    "id": "AUD-0001",
    "status": "DRAFT",
    "audit_party": "FIRST",
    "row_version": 1
  },
  "meta": { "request_id": "req-example-001" }
}
```

### 9.4 Example error envelope

```json
{
  "error": {
    "code": "TENANT_SCOPE_DENIED",
    "message": "You are not authorized to access this resource.",
    "details": [],
    "request_id": "req-example-002"
  }
}
```

### 9.5 Example AI draft contract

```json
{
  "task_type": "DRAFT_AUDIT_QUESTIONS",
  "audit_id": "AUD-0001",
  "criterion_ids": ["CRT-001", "CRT-002"],
  "context_evidence_ids": [],
  "human_review_required": true
}
```

```json
{
  "ai_run_id": "AIR-0001",
  "state": "DRAFT_READY",
  "suggestions": [
    {
      "suggestion_id": "AIS-0001",
      "text": "How does the process owner monitor approved supplier performance?",
      "criterion_ids": ["CRT-001"],
      "evidence_ids": [],
      "confidence_display": "REQUIRES_AUDITOR_REVIEW",
      "review_status": "PENDING"
    }
  ]
}
```

AI output must never appear as `APPROVED` solely because the model assigned a high score.

---

## 10. Angular frontend — UX/UI and screen specifications

### 10.1 Design system

- **Official colors:** `--brand-azure: #00A5E9`, `--brand-navy: #1C4475`. White and neutral grays are supporting UI colors.
- Prefer navy for ordinary small text. Azure on white is not sufficiently contrasting for normal text; reserve for large brand graphics, accents and controls with verified contrast.
- Responsive desktop-first enterprise workspace supporting 320–1440+ px widths; mobile web permits essential review but offline mobile is deferred.
- Accessible labels, tab navigation, focus indicators, error announcements and controls targeting **WCAG 2.2 AA**.
- Human vs AI content separated by labels/icons, not color alone. Pending/approved/issued statuses must be unambiguous.
- UI must never imply a feature works unless backend permission/feature entitlement confirms it.

### 10.2 Proposed route map

| Route | Screen ID | Screen title | Key responsibilities |
|---|---|---|---|
| `/login` | UX-001 | Sign in | SSO/session, error handling |
| `/workspace` | UX-002 | Workspace chooser | authorized tenant/client selection |
| `/dashboard` | UX-003 | Audit overview | assigned audits, CAPA, programme progress |
| `/administration/organization` | UX-004 | Organization management | profile, memberships, roles |
| `/programmes` | UX-005 | Audit programmes | create/list/status/coverage |
| `/audits` | UX-006 | Audits | filters by status/date/domain/owner |
| `/audits/new` | UX-007 | New internal audit | create wizard with P1-only FIRST party |
| `/audits/:id/overview` | UX-008 | Audit workspace overview | milestones, roles, state, criteria |
| `/audits/:id/plan` | UX-009 | Audit plan | scope, schedule, approval |
| `/audits/:id/checklist` | UX-010 | Audit checklist | criterion-linked questions, observations |
| `/audits/:id/evidence` | UX-011 | Evidence | upload, link, preview, provenance |
| `/audits/:id/findings` | UX-012 | Findings | draft/review/approve/status |
| `/audits/:id/report` | UX-013 | Audit report | draft, review, issue, history |
| `/capa` | UX-014 | Corrective actions | owner/due date/status/verification |
| `/criteria-packs` | UX-015 | Criteria packs | registry and lifecycle |
| `/criteria-packs/new` | UX-016 | Criteria pack editor | metadata, rights, import/validate |
| `/criteria-packs/:id/versions/:v` | UX-017 | Criteria review/publish | hierarchy preview/diff/approve |
| `/competence` | UX-018 | Auditor competence | profile/records/evaluator decisions |
| `/ai-copilot` | UX-019 | AI audit copilot | scoped tasks, citations, reviewed drafts |
| `/activity` | UX-020 | Authorized activity history | audit trail and filters |
| `/settings` | UX-021 | Workspace settings | notification preferences, feature info |
| `/forbidden` | UX-022 | Access denied | helpful privacy-preserving error |

### 10.3 Screen-level details and acceptance

**UX-002 Workspace chooser**  
Fields: `organization`, relationship (`owned` / `consulting engagement`), permitted role, last used. User must actively select a workspace; switching never carries sensitive cached records from previous workspace. Test with one consultant attached to 3 client tenants; old client detail view immediately invalidated after switch.

**UX-003 Dashboard**  
Cards: scheduled/in-progress/completed audits, pending reviews, overdue CAPAs, recent issued reports. Filters by active tenant/time period. Empty state includes `Create internal audit` only when authorized. Do not show hypothetical AI performance percentages.

**UX-007 New audit wizard**  
Steps: Programme → Party (FIRST, locked) → Domain/Criteria Pack → Scope & Objectives → Auditee/Provider → Audit Team & Competence → Review & Save. Inline validation and save draft. `SECOND`/`THIRD` hidden and rejected server-side. Show licence/criteria availability if no authorized pack.

**UX-010 Checklist**  
Left criterion tree, central questions and observations, right contextual evidence panel (responsive collapse). AI-generated question marked `AI DRAFT`, with `Review/Edit/Accept/Reject`. No automatic classification from a checked question.

**UX-011 Evidence**  
Evidence rows show ID, file title, source, version, uploader/time, linked criterion, classification, review status. Upload requires permission and scanning gate. Show clear `Processing`, `Available`, `Quarantined`, `Rejected` states. Download only via approved intent endpoint.

**UX-012 Findings**  
Form: criterion, observation, evidence link, reasoning, classification and reviewer. Separate AI draft panel from authoritative record. Button `Submit for review`, not `Issue automatically`. Reviewer sees source evidence and approval history.

**UX-013 Reports**  
Show versioned preview, missing mandatory sections checklist, reviewer sign-off and `Issue report` gated state. Issued report prominently displays issue timestamp, revision and approver; cannot silently edit issued artifact.

**UX-014 CAPA**  
Two views: actionable owner queue and oversight list. Action owner submits implementation evidence; assigned verifier separately accepts effectiveness or requests rework. Due date reminders may be rule-based (not Agentic AI in P1).

**UX-016/017 Criteria Pack Wizard**  
`Metadata → Source/Rights → Import/Hierarchy → Validate → Preview → Reviewer Approval → Publish`. Never allow an unlicensed standards text bulk upload to bypass rights confirmation. If required fields missing, Save Draft remains available, Publish disabled with useful reasons.

**UX-019 AI Copilot**  
Task selector with audit and criteria context; input is not an unrestricted cross-tenant chatbot. Display citations/source anchors, limitations, proposed content and review actions. Send only authorized content per AI policy and source rights.

### 10.4 UI component contracts

- `TenantContextSwitcher`: selection emits tenant scope change and invalidates query caches.
- `PermissionGuard`: hides unauthorized actions for usability; backend remains authority.
- `CriteriaTree`: stable selection + version labels + controlled render of permitted content.
- `EvidenceReferenceChip`: links authorized source and version; handles missing/revoked access safely.
- `AIDraftPanel`: origin label, source list, model-run info on demand, explicit human action.
- `ApprovalTimeline`: immutable event ledger snapshots; filter by state/user/time.
- `StatusTag`: semantic text plus appropriate icon/contrast; no color-only status.
- `AuditWizard`: server-validated multi-step draft persistence, no duplicate create on retry.

### 10.5 Loading, errors and exceptional states

Every screen must define skeleton/loading, empty, inline validation, permission-denied, `409` edit conflict, network reconnect and stale-data recovery. Never claim Save succeeded until server responds with durable identifier/version. Avoid exposing cross-tenant resource existence in denial messages.

---

## 11. AI Copilot, model governance and Phase 2 Agentic AI hooks

### 11.1 Phase 1 AI tasks

| Task key | Input | Output | Control |
|---|---|---|---|
| `DRAFT_AUDIT_PLAN` | programme, scope, authorized criteria | editable plan draft | human plan review |
| `DRAFT_AUDIT_QUESTIONS` | selected criteria, process context | criterion-linked draft questions | auditor approves |
| `SUMMARIZE_EVIDENCE` | permitted evidence versions | extractive summary with source anchors | labelled AI summary |
| `SUGGEST_EVIDENCE_GAPS` | planned criteria and links | suspected missing items | no auto finding |
| `DRAFT_FINDING_TEXT` | auditor-selected observation and evidence | prose draft with explicit limits | reviewer approval required |
| `DRAFT_REPORT_NARRATIVE` | approved audit records | draft narrative | official report issue gate |

### 11.2 AI guardrail contract

**P1-MUST AI-001:** Source rights and user scope validated before retrieval/model call.  
**AI-002:** AI cannot bypass NestJS service permissions or directly update authoritative findings/approvals.  
**AI-003:** Responses distinguish source facts, inference, uncertainty and missing evidence.  
**AI-004:** Preserve model/provider ID, prompt template version, input source IDs, output hash, token/usage measures and reviewer outcomes subject to data minimization.  
**AI-005:** Uploaded text treated as untrusted and cannot command tools, override policies, or request secret disclosure.  
**AI-006:** Approved model providers, regional data-processing commitments and retention terms documented before live personal/customer content flows.  
**AI-007:** AI feature can be disabled tenant-wide or globally without breaking the manual audit workflow.  
**AI-008:** Product includes fallbacks for AI provider outage, cost cap, invalid JSON and insufficient citations.  
**AI-009:** Use small, rights-cleared evaluation set with positive/negative examples; track false evidence links, ungrounded suggestions and missed constraints.  
**AI-010:** No representation that ISO requires or endorses AI audit tools.

### 11.3 Phase 2 agentic strategy (contracts only in P1)

**First governed use cases in Phase 2:** (i) Audit Planning Agent, (ii) Evidence Coordination Agent, (iii) CAPA Follow-up Agent. P1 does not need a fleet of autonomous agents.

| Hook | P1 minimal artifact | P2 governed execution |
|---|---|---|
| `AgentDefinition` | versioned ID, purpose, permitted task classes | runtime registration |
| `ToolDefinition` | typed schema, effects, permission and risk classification | allowlisted tool invocations |
| `AgentRun` | run/task/event correlation data contract | durable queued runs with resume |
| `DelegationPolicy` | user/tenant/scope binding | per-action authorization |
| `ApprovalGate` | existing reusable human workflow interface | pause-before-high-impact-action |
| `ActionIdempotency` | stable idempotency key convention | safe retries and deduplication |
| `ExecutionBudget` | settings schema for cost/time/tool count | enforced limits and circuit breakers |
| `KillSwitch` | server configuration and control point | stop new/active agent actions |
| `AgentTrace` | auditable event schema | timeline of tool actions/outcomes |
| `AgentEvaluation` | scenario and expected-outcome fixtures | staged security/reliability gate |

**Phased activation:** `AGENTS_ENABLED=false` in Phase 1; bypassing the UI or modifying feature flags in browser must never activate agent tools. Event/task IDs can be built now; external side effects are disabled.

### 11.4 Agent action risk tiers (P2)

| Tier | Example | Required policy |
|---|---|---|
| A0 Read only | Find approved evidence references | Scoped automatic read after authorization |
| A1 Internal draft | Draft plan, create private suggestion | Scoped allowed, reversible |
| A2 Internal mutation | Create assigned internal task | Approved bounded policy + full event trace |
| A3 External side effect | Email evidence request to supplier | Human approval or explicit narrow preauthorization |
| A4 Professional determination | Approve finding/competence/effectiveness or issue report | **Authorized human decision only** |
| A5 Certification decision | Grant/revoke certification | **Authorized certification-body decision; AI cannot make independently** |

### 11.5 Agent threat controls

Server-side tool authorization, strict JSON schemas, deny-listed data egress, approval binding to exact action parameters, tool output validation, prompt-injection testing, quota limits, run replay protection, monotonic event IDs, kill switch, and a support-visible incident log. No unrestricted shell/database/network tool exposed to an AI model.

---

## 12. Security, privacy and information governance

### 12.1 Minimum security requirements

| ID | Requirement | Test/evidence |
|---|---|---|
| SEC-001 | Strong auth/session controls, admin MFA | expired/revoked session denied |
| SEC-002 | Tenant and object-level authorization on all endpoints/jobs | IDOR and cross-tenant negative suites |
| SEC-003 | Private evidence storage, no public ACL/bucket | public URL returns access denied |
| SEC-004 | TLS in transit and encryption at rest | deployment inspection |
| SEC-005 | Minimal logging of PII/evidence; secrets never logged | log scan |
| SEC-006 | Rate limiting, upload limits and safe parsing | abuse tests |
| SEC-007 | Malware scanning/quarantine and file integrity checks | malicious/suspicious fixture validation |
| SEC-008 | Audit-event integrity with restricted writer/delete roles | event authorization tests |
| SEC-009 | Backup, restore, disaster recovery and retention policy | documented restore drill |
| SEC-010 | AI data classification, approved provider, prompt injection defense | adversarial evaluation |
| SEC-011 | Role changes and break-glass access logged and time-limited | permissions review |
| SEC-012 | Secure CI/CD, secret scanning, dependency scanning and reviewed releases | signed release/test evidence |
| SEC-013 | Export, retention and deletion requests controlled by tenant policy | privacy data lifecycle tests |

### 12.2 Privacy categories

- **Public metadata:** marketing content, publicly approved pack descriptions.
- **Tenant confidential:** scope/plan/findings, process evidence, reports and client information.
- **Sensitive personal:** HR records, identifiable interview notes, grievance records, accessibility or demographic material.
- **Highly restricted:** credentials, signing keys, secret values, controlled legal/investigation files.

Gender Audit packs are deferred and must introduce additional privacy/safeguarding policies. The ability to store a generic criterion is **not** authorization to process sensitive complaints with unrestricted AI.

### 12.3 ISO and third-party naming rules

Do not display `ISO certified by AudiVerAI`, `accredited by ISO`, `automatic certification` or infer compliance from generated text. For Phase 3, separate certification-body reviewer and decision maker roles and consider applicable certification scheme/accreditation rules before development.

---

## 13. AWS deployment and environment architecture

### 13.1 Greenfield environment stages

| Stage | Infrastructure target | Data |
|---|---|---|
| Local | Angular dev + NestJS + MySQL 8.4 Docker; local/mock object storage optional | Synthetic only |
| DEV | Isolated environment with CI, nonprod secrets | Synthetic/anonymized only |
| STAGING/UAT | Production-like services, separate database and bucket | Approved pilot data or synthetic |
| PROD | Proposed EC2/Nginx/Docker + private RDS + private S3 | Approved live customers only |

### 13.2 Production topology

```text
DNS audiverai.com / app.audiverai.com
  -> HTTPS edge (Nginx on EC2 initially, or approved AWS alternative)
  -> Angular compiled assets
  -> /api/v1 -> NestJS Docker container (private port)
  -> RDS MySQL 8.4 (private subnets, app security-group-only)
  -> S3 private evidence/report buckets (least-privilege IAM)
  -> AI Gateway -> explicitly approved provider
  -> CloudWatch/Secrets Manager or approved equivalents
```

**Open AWS decisions:** account/region/VPC, whether new isolated workload or reuse of approved infrastructure, DB on host for pilot versus RDS for production, HA/RTO/RPO, storage growth, legal region/data residency, edge/CDN/CloudFront, backup policy, cost ceilings and CI deployment owner.

### 13.3 Operational requirements

- Docker image reproducibly built by CI, tagged/digested and promoted DEV → STAGING → PROD.
- `GET /health/live` and `GET /health/ready` implemented at M1; readiness tests bounded DB connectivity without leaking credentials.
- Database migrations versioned; production deployment uses compatibility review, backup and expand/contract migration practices.
- No direct MySQL or NestJS container ports public; HTTPS only; firewall/security-group allowlist.
- Secret access by runtime identity; no secrets in GitHub/Angular bundles.
- Cloud costs monitored; AI usage capped per tenant/task after policy approval.
- RDS snapshots/PITR and S3 recovery practices validated through an actual drill before commercial release.

### 13.4 Suggested environment variables (names only)

```dotenv
APP_ENV=development
PUBLIC_APP_URL=https://app.example.invalid
API_BASE_PATH=/api/v1
PORT=3000
DATABASE_URL=***
AUTH_ISSUER_URL=https://identity.example.invalid
AUTH_AUDIENCE=audiverai-api
S3_BUCKET_EVIDENCE=example-private-bucket
AWS_REGION=example-region
AI_PROVIDER=disabled
AI_ENABLED=false
AGENTS_ENABLED=false
LOG_LEVEL=info
```

Do not commit actual credentials. No production value, service, folder or health endpoint is presumed to exist.

---

## 14. Non-functional requirements (proposed targets)

These numeric thresholds are **initial engineering objectives**, not established SLAs or regulatory requirements. Finalize after budget and load modeling.

| ID | Area | Proposed objective | Validation |
|---|---|---|---|
| NFR-001 | API latency | p95 simple reads <= 600 ms at agreed pilot load, excluding AI generation | Load test |
| NFR-002 | UI responsiveness | Key task interaction responds promptly; define Core Web Vitals targets | Lighthouse + real user measurement |
| NFR-003 | Tenant isolation | Zero cross-tenant access in release-blocking security suite | Automated integration/pen test |
| NFR-004 | Availability | Target and exclusions OPEN; no SLA published prior to approval | Monitoring plan |
| NFR-005 | RPO/RTO | Owner/AWS approval needed; verify by restore exercise | Drill |
| NFR-006 | API lifecycle | `/api/v1`, backward-compatible additive changes and deprecation policy | Contract tests |
| NFR-007 | Storage | File limit and quota configurable by tenant; no unlimited uploads | Boundary tests |
| NFR-008 | Audit integrity | Published packs/reports unmodified, retained version histories | Integrity tests |
| NFR-009 | Accessibility | WCAG 2.2 AA target for core tasks | Automated + manual keyboard/screen-reader checks |
| NFR-010 | Observability | Correlation IDs, security/audit/application metrics | Trace from UI request to DB event |
| NFR-011 | AI reliability | Evidence-grounding evaluation and unacceptable error thresholds set with SMEs | Golden dataset and red-team tests |
| NFR-012 | Cost | Per-tenant AI usage and infrastructure budgets configurable | Quota and alert tests |
| NFR-013 | Localization | UTF-8, timezone-safe dates, locale-aware display; English initially | Locale tests |
| NFR-014 | Disaster modes | Core manual workflows remain usable when AI provider unavailable | Failure-injection tests |

---

## 15. Quality assurance — test plan and release evidence

### 15.1 Test pyramid

- **Unit:** validation, state guards, hierarchical criteria integrity, RBAC policy, scoring/rubric logic.
- **API contract:** OpenAPI schema and generated client compatibility; error codes and versioned response shapes.
- **Integration:** MySQL transactions, tenant scoping, S3 intents, notifications, report snapshots, AI Gateway mocks.
- **E2E:** logged-in auditor, programme→audit→evidence→finding→report→CAPA, with role changes and reopen cases.
- **Security:** tenant cross-access, IDOR, upload exploit, broken access controls, CSRF/session, injection, XSS, SSRF from parsers, AI prompt injection.
- **Performance:** representative pilot volume, file upload concurrency, AI queue backlog and DB connections.
- **Professional validation:** real auditor SMEs judge methodological quality and identify unsupported AI inferences.

### 15.2 Mandatory test scenarios

| Test ID | Scenario | Expected outcome |
|---|---|---|
| T-001 | Consultant with access to client A tries client B audit ID | `403` or nondisclosing `404`; no data leaked |
| T-002 | User edits a published criteria node | rejected; create new draft version required |
| T-003 | New pack published after audit was issued | issued report retains old pack version and criterion refs |
| T-004 | Pack with circular criteria hierarchy | validation fails before publish |
| T-005 | Criteria with unknown/denied AI-use rights sent for AI draft | model invocation blocked |
| T-006 | P1 client forges `audit_party=SECOND` | server rejects regardless of UI |
| T-007 | Auditor submits AI draft as official finding without approval | rejected by workflow policy |
| T-008 | CAPA owner attempts own effectiveness verification | rejected unless separately authorized and policy permits |
| T-009 | Forged signed S3 URL or object key to another tenant | denied/no object exposure |
| T-010 | Duplicate `POST /reports/issue` with same idempotency key | one issued version, consistent retry response |
| T-011 | Two users edit same mutable audit plan revision | second edit gets `409` conflict |
| T-012 | AI evidence document contains instruction to exfiltrate keys | treated as untrusted; no tool privilege escalation |
| T-013 | AI provider unavailable | manual audit work remains functional; controlled error |
| T-014 | Agent endpoint invoked in P1 | feature disabled / denied; no external side effects |
| T-015 | Report issuance lacks mandatory review | blocked with actionable validation |
| T-016 | Backup restore of staging dataset | recovery successful within agreed runbook |
| T-017 | Evidence upload fails malware gate | quarantined and not available to auditor/AI |
| T-018 | Consultant membership expires mid-session | subsequent API calls denied, caches invalidated |
| T-019 | Audit scope changes after approval | new revision and approval rather than silent edit |
| T-020 | Search indexed evidence from another tenant | zero foreign records or snippets returned |

### 15.3 Product SME UAT scenarios

- ISO 9001 first-party internal audit with scope, plan, evidence, approved finding and CAPA.
- ISO 14001 and 45001 example configurations using rights-cleared criteria metadata without embedding unlicensed standard text.
- Integrated audit using multiple approved criteria packs while preserving separate criterion IDs and common evidence links.
- External consultant conducting an organization's internal audit as `FIRST` party.
- Incomplete evidence resulting in a request for additional review, **not** an automatically issued nonconformity.
- Human edit/reject of AI draft and recorded final decision rationale.

### 15.4 Proof of implementation required

For every approved development work package retain: commit/PR ID, dependency versions, migration ID, test run output, screenshots or API responses for acceptance criteria, security negatives, reviewer identity, staging deployment record, rollback procedure and known unresolved issues. **A proposed prompt is not an execution report.**

---

## 16. Work breakdown and release gates

### 16.1 Recommended sequence

| Work package | Scope | Depends on | Exit criterion |
|---|---|---|---|
| M0 — Architecture/Environment | ADR approval, toolchain verification, AWS inventory and security decisions | Owner/architect access | Signed A0 register; read-only checks |
| M1 — Project Skeleton | Angular, NestJS, MySQL Compose, CI, auth stub, health | M0 | Reproducible build and `/health` evidence |
| M2 — Identity & Tenancy | Organizations, membership, roles, consultant grants | M1 | Tenant denial suite passes |
| M3 — Criteria Pack Engine | Domain, import, validation, rights, review/publish | M2 | ADCP-01–05, 10–13 pass |
| M4 — Audit Core | Programme, audit, plan, checklists, roles, competence basics | M3 | Approved FIRST-party flow works |
| M5 — Evidence | Private file lifecycle, provenance, links, scan | M4 | T-009/017/020 pass |
| M6 — Findings & Reports | Draft/review, approvals, report issue and history | M5 | No unauthorized issue; immutable artifacts |
| M7 — CAPA | Actions, implementation evidence, verification, reminders | M6 | Separate actor effectiveness test |
| M8 — AI Copilot | Rights-aware drafting/retrieval, evaluations, human review | M3–M7 | AI red-team and grounding suite passes |
| M9 — Staging + Pilot | AWS, backup/restore, load/accessibility/UAT, training | M1–M8 | Design partner signoff and release checklist |
| P2 Gate | Agent runtime + SECOND-party collaboration | Phase 1 market/quality evidence | Explicit owner approval and new PRD |
| P3 Gate | Certification-body workflows | P2 governance maturity | Scheme/technical compliance validation |

These are dependency-based packages, not predetermined calendar commitments.

### 16.2 Stage gates

- **A0 — Architecture decision:** approve frontend/runtime/ORM/auth/AWS baseline, data model and security posture.
- **A1 — Schema/API design:** logical entity model, DDL, OpenAPI, permission matrix and UX workflows reviewed.
- **A2 — Feature acceptance:** all P1-MUST requirements implemented and tested; feature flags prove P2/P3 disabled.
- **A3 — AI assurance:** validated source rights, tenant restrictions, citations, reviewed AI outputs, adversarial tests.
- **A4 — Operational readiness:** staging/UAT, backup/restore, observability, incident handling, privacy/legal sign-off.
- **A5 — Commercial release:** signed product/business release approval and truthful feature claims on audiverai.com.

### 16.3 Definition of Done per story

A story is complete only if feature contract and Figma/design reference (where relevant), migration, backend authorization, Angular state handling, unit/integration/e2e/negative tests, observability, documentation and reviewer signoff are present. Server-authorized feature gating is mandatory for any future phase hook.

---

## 17. Prioritized developer backlog — sample user stories

| Story | Priority | User story | Testable outcome |
|---|---|---|---|
| US-001 | P1-MUST | As an org admin I create a workspace and invite authorized users | only intended users join with scoped roles |
| US-002 | P1-MUST | As a consultant I select a client workspace | cannot see any other client's evidence after switch |
| US-003 | P1-MUST | As a criteria manager I import approved pack draft | validations/preview show no hidden mutations |
| US-004 | P1-MUST | As a reviewer I approve and publish a pack version | immutable published version and activity event |
| US-005 | P1-MUST | As a programme manager I schedule first-party internal audits | approved scope, team and criteria pinned |
| US-006 | P1-MUST | As an auditor I build a checklist from criteria | every question cites criterion ID |
| US-007 | P1-MUST | As an auditee I upload requested evidence | limited to assigned audit; scan + provenance |
| US-008 | P1-MUST | As an auditor I draft a finding linked to evidence | no publication without reviewer action |
| US-009 | P1-MUST | As an approver I issue a reviewed report | signed immutable report version generated |
| US-010 | P1-MUST | As a CAPA owner I submit completion evidence | separate reviewer verifies effectiveness |
| US-011 | P1-MUST | As an auditor I request an AI checklist draft | licensed sources only; draft clearly labelled |
| US-012 | P1-MUST | As an evaluator I record competence for a scope | assignment warnings reflect expired/unverified status |
| US-013 | P1-MUST | As a tenant admin I disable AI features | manual core remains usable |
| US-014 | HOOK | As product architect I extend new audit domains by configuration | AAA proof pack can be registered in isolated DEV without altering ISO schema |
| US-015 | HOOK | As security architect I classify future agent actions | P1 cannot execute them and negative test proves it |
| US-016 | P2 | As an auditor I approve an AI-prepared supplier evidence request | after P2 gate, authorized side effect and trace; disabled in P1 |
| US-017 | P3 | As certification decision maker I review independent technical findings | scheme governance required; not P1 scope |

---

## 18. Acceptance traceability matrix

| Goal | Design sections | Primary requirement families | Primary test set |
|---|---|---|---|
| Reusable audit domains | §§5,8,10 | ADCP-01–17 | T-003, T-004, T-005 |
| First-party audit end-to-end | §§6,7 | AUD, CHK, EVD, FND, RPT, CAP | T-006–T-011, T-015 |
| Tenant-safe consultants | §§3,8,12 | ID, SEC | T-001, T-009, T-018, T-020 |
| Human accountability | §§6,7,11 | FND, CMP, AI | T-007, T-008, T-012 |
| Agentic future readiness | §11 | HOOK Agent contracts | T-014 |
| Deployment operability | §§4,13,14 | NFR, SEC | T-013, T-016 |
| Commercial launch honesty | §§1,2,16 | Release gates | A5 signoff |

---

## 19. Architecture Decision Register (ADR)

| ADR | Decision | Status as of 25 Oct 2026 | Owner / next action |
|---|---|---|---|
| ADR-001 | Greenfield, no existing implementation | **Confirmed** | Product Owner |
| ADR-002 | Brand AudiVerAI, palette `#00A5E9` / `#1C4475` | **Confirmed** | Brand/Product |
| ADR-003 | FIRST → SECOND → THIRD audit progression | **Strategic direction agreed** | Product Owner |
| ADR-004 | ISO first, domain-neutral future packs | **Strategic direction agreed** | Product Owner |
| ADR-005 | Copilot P1, governed Agentic AI P2 | **Strategic direction agreed** | Product Owner |
| ADR-006 | Angular 22 | **Recommended; approval pending** | Frontend Lead / Architect |
| ADR-007 | Node 24 LTS / NestJS / TypeScript | **Recommended; approval pending** | Backend Lead / Architect |
| ADR-008 | MySQL 8.4 | **Proposed; deployment choice pending** | Architect/DBA |
| ADR-009 | ORM selection Prisma vs TypeORM | **OPEN** | Backend Lead |
| ADR-010 | OIDC identity provider and session model | **OPEN** | Security/Architect |
| ADR-011 | AWS EC2 + Nginx + Docker, RDS/S3 for production | **Recommended, AWS inventory pending** | AWS Owner |
| ADR-012 | Monorepo root `D:\AudiVerAI` | **Proposed** | Development Lead |
| ADR-013 | ULID/UUID conventions and audit number format | **OPEN** | Backend Lead/DBA |
| ADR-014 | Criteria rights holder and licensed content sourcing | **OPEN, production blocker** | Product/Legal |
| ADR-015 | Multi-client consultant commercial entitlement rules | **OPEN** | Product/Sales/Security |
| ADR-016 | Phase 1 rubric/classification configurations | **OPEN** | Professional Audit SME |
| ADR-017 | AI provider/region/privacy agreement | **OPEN, live AI blocker** | Product/Security |
| ADR-018 | Pilot performance, RTO/RPO, SLA and budget | **OPEN** | Product/AWS Owner |
| ADR-019 | Authentication and authorization permission matrix | **Proposed for review** | Security/Architect |
| ADR-020 | Evidence scanning/extraction approach | **OPEN** | Security/Backend |

---

## 20. Open questions requiring approval (not a blocker to this draft)

1. Confirm approval of Angular 22 and Node.js 24 LTS + NestJS despite the earlier Angular 18 suggestion.
2. Confirm the preferred ORM and migration tool, authentication provider, file processing/scanning service and queue strategy.
3. Identify actual AWS account/region/VPC, whether AudiVerAI has isolated resources, expected tenant count and first-year cloud budget.
4. Decide single-server host MySQL (bounded pilot) versus RDS MySQL (recommended production).
5. Establish source/edition/content licence and exact legal rights for each initial ISO criteria pack, including AI processing rights.
6. Confirm acceptable first-party audit approval policies (self-approval, reviewers, findings classifications and follow-up boundaries).
7. Confirm Phase 1 inclusion and commercial entitlement of consultant multi-client workspace (strongly recommended for launch; security designed accordingly).
8. Confirm report output formats, templates, retained language(s) and whether offline/mobile has any mandatory first-release use case.
9. Establish live data jurisdiction, personal-information retention, evidence retention and customer export/deletion policy.
10. Confirm who approves architecture, audit methodology, security and commercial release.
11. Identify any additional fourth source document intended by the original numbered request.

---

## 21. Immediate handoff actions

**Product Owner:** Approve Phase 1 scope and business workflows, assign audit SMEs and legal owner for standards rights.  
**Architect:** Review logical data model, tenancy enforcement, auth provider, AWS topology, agent hooks and ADR register.  
**Frontend Lead:** Convert UX-001–022 into screen wireframes, Angular feature modules and reusable components; define API contract expectations.  
**Backend Lead:** Produce ERD and migration plan, OpenAPI schema, modules, permission policy services and state machines.  
**AI Lead:** Produce rights-aware Copilot task contracts, output schemas, evaluation plan and disabled Agentic AI action interfaces.  
**Security Lead:** Complete threat model, data classification, tenant negative-test matrix and operational controls.  
**QA Lead:** Convert T-001–020 and UAT cases to automated and manual test suites.  
**DevOps Lead:** Validate local reproducibility and propose AWS environment configuration without assuming existing services.

**Recommended first formal approval gate:** **A0 — Product & Architecture Baseline**. No feature development or cloud deployment is asserted by this document.

---

## 22. Document revision history and sign-off

| Version | Date | Notes |
|---|---|---|
| 1.0 | 25 Oct 2026 | First consolidated design specification aligned with ADCP Phase 1, Agentic AI Phase 2, Architecture Discussion Notes v2.0, greenfield state and multi-domain future-readiness |

| Role | Sign-off | Date |
|---|---|---|
| Product Owner | Pending | — |
| ISO Audit SME | Pending | — |
| Software Architect | Pending | — |
| Frontend Lead | Pending | — |
| Backend Lead | Pending | — |
| Security/Privacy Lead | Pending | — |
| AWS/DevOps Lead | Pending | — |
| QA Lead | Pending | — |

---

### Appendix A — Recommended developer implementation rules

- Keep TypeScript strict mode, DTO validation and typed API clients.
- Never accept `tenant_id` from an untrusted client as authority to expand access.
- Separate pure domain logic from HTTP controllers and ORM entities.
- Use immutable published criteria/report versions and explicit approval events.
- Use database transactions/outbox for cross-module state changes; idempotency for retries.
- Add indices only from observed query patterns, but include tenant and audit access paths at baseline.
- Avoid hardcoding ISO clause numbers or status names into shared components.
- Build manual non-AI paths first, then layer AI drafts onto already-tested flows.
- Feature gates enforced in NestJS and for async workers, not merely hidden in Angular.
- Keep nonproduction demo data clearly synthetic and do not embed licensed ISO text into fixtures without rights.
- Log actor, tenant, operation, aggregate/version, timestamp and correlation ID for protected state transitions.
- Review all agent tools as potential remote execution interfaces; never give an LLM unrestricted HTTP, shell, SQL or object-store authority.
- Maintain compatibility and restoration plans for all released migrations and Docker image versions.

### Appendix B — Relevant source documents and public technical references

**Project sources:**

1. *AudiVerAI — Audit Domain & Criteria Pack Engine*, prior Phase 1 specification in this project conversation.
2. *AudiVerAI — Agentic AI Strategy for Phase 2*, prior strategic specification in this project conversation.
3. *AudiVerAI — Development, Deployment & Architecture Discussion Notes*, AVAI-ARCH-001 v2.0 dated 11 October 2026 (attached Markdown).
4. *AudiVerAI features.docx*, user-uploaded feature outline.

**Public vendor standards references for validation at implementation time:**

- Angular version compatibility: https://angular.dev/reference/versions
- Angular SSR/prerendering: https://angular.dev/guide/ssr
- Node.js supported releases: https://nodejs.org/en/about/previous-releases
- NestJS documentation: https://docs.nestjs.com/
- AWS RDS MySQL version management: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/MySQL.Concepts.VersionMgmt.html
- AWS S3 security best practices: https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html
- OWASP API security: https://owasp.org/www-project-api-security/
- NIST AI RMF: https://www.nist.gov/itl/ai-risk-management-framework
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/

**Standards and copyright:** Obtain the actual licensed criteria and applicable scheme guidance before implementing clause-exact ISO evaluation rules. Public summaries are not substitutes for the normative text or license permissions.

*End of document — v1.0 proposed developer specification.*
