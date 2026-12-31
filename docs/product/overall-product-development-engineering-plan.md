# Overall Product Development & Engineering Plan v1.0

**Document ID:** AVAI-MASTER-PLAN-001  
**Source version/date:** v1.0, 12 Dec 2026  
**Original v1.0 authority status:** Working baseline for Product Owner and Engineering review; pending formal roadmap approval.  
**Original:** [`AudiVerAI_Overall_Product_Development_and_Engineering_Plan.docx`](../source-material/AudiVerAI_Overall_Product_Development_and_Engineering_Plan.docx)

**Current planning revision:** The owner has directed the Phase 1A/1B scope and 16 January 2027 Phase 1A MVP deadline below. That direction is the current approved planning target and supersedes the original v1.0 sequence for scheduling. It does not authorize implementation of any story or milestone by itself; exact story/batch approval and separate material-change approvals remain required. The original DOCX and v1.0 source-plan table are retained as historical source material.

This Markdown integration record preserves the original source document and its historical status. It is not a replacement for the original DOCX. The owner-directed Phase 1A/1B revision below is the current approved planning target; it does not authorize feature implementation.

## Roadmap as stated in v1.0 (historical source sequence)

| Stage | Source-plan scope | Source-plan exit evidence | Authority note |
|---|---|---|---|
| R0 — Baseline & stabilization | Repository hygiene, reproducible build, test inventory, secrets cleanup, migration verification, architecture decision log | Build/test results, ambiguity review, baseline tag/branch | Preserve current user work; do not clean/reset the tree. Git operations require separate authorization. |
| R1 — Organization foundation | Organization profile, governance contacts, timezone, user/member lifecycle, scoped RBAC | Organization and tenant-scope checks | Architecture Baseline restricts Phase 1 to one organization per workspace and existing `User.organizationId`/RBAC. |
| R2 — Organization structure | Functions, representative history, cycle configuration | History and policy verification | AUD-FUN-01 authorizes only its schema/migration scope; later R2 work needs its own story approval. |
| R3 — Audit programme | Cycle-bound programme, function entries, representatives, frequency, occurrence generation | No duplicate occurrences | Follow the occurrence-driven architecture decisions. No automatic legacy conversion. |
| R4 — Audit planning & notifications | Occurrence-specific plans, assignments, approvals, outbox, retry, cancellation/reschedule | End-to-end plan and delivery evidence | Organization Head approvals and exact-plan-version rules in the Architecture Baseline govern. |
| R5 — Criteria & checklist foundation | Criteria pack/version, rights, criterion IDs, checklist linkage and review | Immutable published versions and reproducible historical references | Implementation requires approved requirement/story and rights decisions. |
| R6 — Evidence & audit execution | Storage abstraction, scanning, provenance, checklist execution and observations | Secure upload/download and acceptance evidence | Follow approved evidence lifecycle and security controls. |
| R7 — Findings, reports & CAPA | Reviews, finding approvals, reports, corrective action and effectiveness | No unauthorized issuance/closure | CAPA is deferred by the current owner-confirmed Phase 1 boundaries; do not treat this plan row as authorization. |
| R8 — AI Copilot | Rights-aware retrieval/drafting, citations, reviewer controls and evaluation | Grounding/adversarial and provider/privacy evidence | Phase 1 AI is assistive only and requires human review. |
| R9 — Pilot & operational readiness | UAT, security, backup/restore, monitoring, runbooks, training and commercial approval | Pilot/release gate | Release requires separate explicit owner approval. |
| P2 — Second party & Agentic AI | Inter-organization grants and governed agents | Separate P2 PRD, threat model and acceptance gate | Deferred; no activation without separate approval. |
| P3 — Third party/certification body | Scheme governance and certification-body workflows | Domain/legal validation | Deferred; no activation without separate approval. |

## Owner-directed delivery revision: Phase 1A and Phase 1B

### Phase 1A - Core MVP

**Hard completion deadline: 16 January 2027.** The Phase 1A target is a complete, tested core operational audit-management workflow. AI integration is not a Phase 1A dependency.

**Baseline status supplied for this revision:** The owner reports the Phase A engineering foundation and repository baseline assessment complete, AUD-FUN-01 schema/migration work previously implemented, and FM-01 Function Catalogue delivered. The FM-01 record contains prior focused test/build results and states that live application, role-based, browser acceptance, and Git checkpointing remain pending. Four Function permission records and six role mappings were separately initialized and verified; the full seed script was not run. These owner-reported/completion-record facts are not new verification performed for this roadmap revision.

| MVP capability | Current repository evidence and planning status |
|---|---|
| Organization management and existing RBAC | **Existing; partial verification.** Auth, organization, invitation, permission-guard code and unit tests exist. Live role-based end-to-end verification remains pending. |
| Function catalogue, hierarchy and status | **Existing; limited verification recorded.** FM-01 code and focused tests/build evidence are in its implementation record. Live browser, login and role-denial acceptance remains pending. |
| Function representatives and assignment history | **Missing.** No representative model, API, or client workflow was found. |
| Programme-function mapping and coverage | **Partial; modification required.** Programme CRUD and ProgrammeCoverage exist, but coverage stores free-text function values rather than a verified relation/history tied to Function. |
| Audit cycle configuration | **Missing.** No cycle model or cycle-management API/UI was found. |
| Audit occurrence generation and lifecycle | **Missing.** No occurrence model or generation/lifecycle API/UI was found. |
| Audit planning, scheduling and approval | **Partial; modification required.** Audit and AuditPlan models and basic plan APIs exist. Current plan editing is draft-based and lacks the occurrence-linked, no-draft, Organization Head exact-version approval workflow required by the Architecture Baseline. No planning UI route was found. |
| Auditor and auditee assignments | **Partial; modification required.** AuditParticipant and backend add/list routes exist. Assignment UI, complete history/revocation, and end-to-end verification were not found. |
| Audit execution and checklist management | **Partial; modification required.** Checklist models and backend routes exist; no audit/checklist frontend workflow or focused audit-module test files were found. |
| Evidence upload, access, review and traceability | **Partial; material completion required.** Backend upload/download code uses local filesystem storage, type/size checks, hashes, and organization/assignment checks. The inspected code does not establish quarantine, malware scanning, version/replacement history, reviewer acceptance, or a complete user workflow required by the baseline. |
| Findings management | **Missing.** No finding model, API, or frontend workflow was found. |
| Audit closure and approval | **Missing/incomplete.** An audit status enum exists, but no closure/approval route or complete approval workflow was found. |
| Essential reports | **Missing.** No report-generation module or report artifact workflow was found. |
| Essential notifications | **Missing.** No notification/outbox implementation was found in the inspected source. |
| Security, integration, regression and end-to-end verification | **Partial; major verification work required.** Unit-test infrastructure and a backend app-level E2E test exist. FM-01 evidence is recorded. A complete Phase 1 workflow/security suite was not found; the client has no configured Playwright/Cypress E2E configuration. No tests were run for this planning revision. |

The terms “missing” and “partial” describe repository inspection, not permission to implement. The owner-supplied Phase 1A list establishes the product target; each feature still needs its approved requirement/SDD, bounded stories, acceptance criteria, and explicit implementation batch authorization. Preserve existing working behavior and the Architecture Baseline.

### Phase 1B - AI integration and advanced capabilities

Phase 1B follows Phase 1A acceptance and has no dependency in the 16 January MVP critical path. Preserve the approved AI architecture: assistive outputs, provider-independent integration abstraction, rights-aware approved sources, and human approval before generated content becomes official.

Phase 1B implementation scope includes the AI audit copilot, assisted checklist generation, evidence analysis/extraction, findings/report drafting, RAG and approved knowledge sources, and advanced AI-assisted workflows. Do not implement these in Phase 1A without a separate explicit owner-approved dependency decision and scope authorization. This sequencing does not change Architecture Baseline Review 7.

## Phase 1A target schedule

The owner-provided target dates are retained. Windows below are targets, not evidence of completion or story authorization.

| Target dates | Milestone and scope | Critical exit evidence |
|---|---|---|
| 15-19 Dec 2026 | Function Management completion: live FM-01 role/UI checks, representatives, assignment history | Function CRUD/status and hierarchy verified for approved roles; representative assignment and history requirements accepted and tested |
| 20-24 Dec 2026 | Programme management, Function coverage/mapping, audit cycles | Organization-scoped programme coverage linked to approved Function data; cycle rules and tests recorded |
| 25-29 Dec 2026 | Occurrence generation and audit planning | Idempotent occurrence lifecycle; occurrence-linked plan, assignment, notification and Organization Head approval flow verified against exact plan version |
| 30 Dec 2026-3 Jan 2027 | Audit execution and checklist workflow | Assigned users complete the approved checklist flow with history and authorization checks |
| 4-7 Jan 2027 | Evidence and findings | Secure evidence lifecycle, reviewer decisions, findings traceability, and negative access tests pass |
| 8-10 Jan 2027 | Audit closure and essential reporting | Required closure approval and accurate report output verified; essential closure/report notifications delivered or their delivery status is durably recorded |
| 11-13 Jan 2027 | Integration, security and regression | Full end-to-end workflow, cross-organization denials, role negatives, regression suite, builds and known defects reviewed |
| 14-16 Jan 2027 | Release acceptance and MVP completion | Owner acceptance against the criteria below; release readiness documented. Deployment/production action remains separately authorized. |

The 25-29 Dec, 30 Dec-3 Jan, and 8-10 Jan windows include weekends and common holiday dates. Team capacity and holiday coverage were not supplied; these are explicit schedule risks, not assumed availability.

## Critical path and parallel work

**Critical path:** approve/reconcile requirements and batch stories -> Function representatives/history and Function-linked programme coverage/cycles -> generate occurrences -> occurrence-linked plans, assignments, Organization Head approval and essential notifications -> assigned checklist execution -> secure/reviewed evidence and findings -> closure approval and reports -> integrated security/regression/E2E acceptance.

Schema and API contracts for cycles, occurrences, representative history, evidence controls, findings, reports, and notification delivery are dependencies, not implementation details to infer. Material schema, migration, API, security, infrastructure, and dependency decisions need explicit approval before implementation; migration execution is separately gated.

Work that may run in parallel after its own batch authorization and shared contracts are stable:

- SDD/story and acceptance-test preparation for independent features can proceed in parallel with already authorized work.
- Backend and frontend slices can proceed in parallel after their API contract, authorization boundaries, and fixtures are approved.
- Notification templates/delivery and reporting design can be prepared alongside planning/closure work if event and status contracts are agreed.
- Cross-cutting test design, test data, and security cases can be prepared while implementation proceeds; passing verification still requires running against integrated behavior.

Parallel work must not duplicate files, alter another batch's scope, or bypass the serial data/workflow dependencies above.

## MVP acceptance criteria

Phase 1A is complete only when evidence demonstrates the end-to-end operational workflow, not merely delivered screens or endpoints:

1. An authorized organization user configures Functions and representatives with history, defines programme coverage and cycles, and generates the correct organization-scoped occurrences without duplicates.
2. An occurrence can be planned, scheduled, assigned to the correct auditors/auditees, submitted, and approved by the authorized Organization Head for the exact version, with required history and notifications.
3. Assigned audit participants complete the checklist workflow, upload/access/review evidence through the approved secure lifecycle, and create and review findings with traceable source evidence.
4. The authorized closure decision is enforced; essential reports and notification/delivery history reflect the accepted audit state.
5. Positive and negative tests prove role permissions, assignments, workflow transitions, object/tenant isolation, file-access boundaries, and direct API denial independently of Angular controls.
6. Backend and frontend builds plus relevant unit, integration, API, regression, and end-to-end suites pass. Any skipped/blocked checks, failures, and known limitations are disclosed; no release-blocking defect remains without explicit owner disposition.
7. Owner acceptance is recorded against the approved requirements, stories, SDDs, and acceptance criteria. Production deployment/release operations still require their separate authorization.

## Schedule risks and contingency

- **Very high scope against a short calendar window:** multiple core capabilities are missing, including cycles, occurrences, findings, closure, reports, and notifications. Repository presence alone cannot establish completion.
- **Holiday/weekend capacity:** schedule dates span weekends and holiday periods; staffing/decision availability is unknown.
- **Approval and migration latency:** several missing capabilities require material data/API/security design and individually approved batches; migrations and their execution have separate gates.
- **Security-critical evidence work:** current local-file handling does not establish the approved quarantine/scanning/version/review lifecycle.
- **Verification gap:** no complete browser E2E path or full cross-organization security/regression evidence is recorded.
- **Brownfield working-tree risk:** substantial pre-existing modified and untracked application, schema, migration, backup, and documentation work exists. Preserve it; do not commit the entire tree as a release shortcut.

Keep the fixed date and scope visible. At each milestone exit, record actual evidence and blockers. If the critical path slips, present the owner with capacity, explicitly approved scope adjustment, and date-change options with impact; do not silently remove requirements, relax quality gates, or alter the deadline. AI remains Phase 1B unless the owner explicitly approves a specific Phase 1A dependency.


## Governing interpretation

- The original v1.0 sequence above is historical source material; the current owner-directed Phase 1A/1B schedule below governs target dates and scope.
- The approved delivery target is not implementation authorization. Only exact owner-authorized stories/batches may be implemented; inclusion here does not approve a story or material change.
- Architecture Baseline v1.0 is the canonical architecture authority and supersedes older greenfield, multi-organization Phase 1, open-ORM, and pending-technology statements where they conflict.
- The plan's consultant multi-client direction and R7 CAPA scope do not override the owner-confirmed Phase 1 boundary: one organization per workspace; cross-organization access and CAPA remain deferred.
- AUD-FUN-01's approved implementation scope remains only Function and FunctionCodeSequence schema plus additive migration. The broader R2 work requires separate stories and approvals.
- The source says its repository review was static and runtime build/test execution was not verified. Its observations are not current verification evidence.

## Change control

Only the owner may approve or change the roadmap. The Phase 1A/1B scope and deadline revision in this document is owner-directed; its approval context is recorded in the decision register. No approval date or signatory is inferred. Record later revisions and their source while preserving the original v1.0 source. Roadmap approval authorizes planning priority only; feature implementation, material decisions, migrations, acceptance, and release retain their separate gates.
