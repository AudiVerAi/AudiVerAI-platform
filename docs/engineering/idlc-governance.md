# AudiVerAI IDLC governance

**Status:** Project governance derived from owner-approved change controls.  
**Methodology source:** [`AudiVerAI_Engineering_Methodology_BMAD_SDD_IDLC_v1.0.docx`](../source-material/AudiVerAI_Engineering_Methodology_BMAD_SDD_IDLC_v1.0.docx), v1.0 dated 12 Dec 2026; that source document remains marked proposed pending formal revision/approval.

## Lifecycle

| Stage | Entry and required work | Exit evidence / gate |
|---|---|---|
| Baseline/intake | Inspect current branch/status including user modifications, roadmap status, applicable SDD/story, owner approval, and current implementation. | Objective and current authorized scope identified; unknowns recorded. |
| Requirements | Analyze actor, workflow, business rules, permissions, in/out scope, and conflicts. | Owner-approved requirement/scope; conflicts resolved. |
| Specification | Define behavior, contracts, acceptance criteria, negative cases, and traceability. | Approved SDD and acceptance criteria. |
| Design/impact | Inspect modules, schema/API/security/history/data effects, compatibility, dependencies, and recovery. | Material design and migration plan approved. |
| Implementation authorization | Present an implementation plan with bounded stories, files, tests, risks, and dependencies. | Explicit owner authorization for the exact story. |
| Implementation | Make only approved changes and update tests/docs. | Focused diff; unexpected scope is stopped for a decision. |
| Verification/review | Run relevant checks; inspect regression/security/authorization and actual evidence. | Recorded results and reviewer findings. No unverified claim. |
| Acceptance | Compare evidence to approved criteria and disclose open issues. | Explicit owner/reviewer acceptance; work status updated. |
| Release/operations | Prepare release, migration, rollback, backup, and monitoring evidence. | Separate explicit authorization for each sensitive operation. |
| Maintenance | Record feedback/defects and propose roadmap changes. | Owner decides roadmap changes; no independent reprioritization. |

## Phase 1 delivery controls

The owner-approved planning target is Phase 1A completion and acceptance by **16 January 2027**. The roadmap contains the controlling milestone windows, dependency chain, acceptance criteria, and risk/contingency actions. AI implementation is Phase 1B after Phase 1A acceptance; it must not enter Phase 1A by implication.

Batching may combine related stories to reduce planning overhead. The authorization checkpoint must name every story/version, scope, acceptance criteria, SDD, and expected files/tests. Approval covers only that list. A batch cannot authorize a material architecture, database/schema, migration execution, security/RBAC, API, infrastructure, dependency, deployment, or release action unless that decision/action has its own explicit approval. Complete one consolidated verification/acceptance review across the authorized batch, with evidence still attributable to each story and criterion.

If a milestone exit is missed or at risk, record actual evidence and blockers and present the owner with options and impact. Do not independently reorder milestones, relax acceptance criteria, remove scope, or change the hard date.

## Approval model

- Owner approval is required for requirements, functionality, priority, roadmap changes, architecture/technology, database design, security, access control, APIs, material dependencies/infrastructure, substantial removals, and scope expansion.
- Minor implementation choices may proceed only within the approved story and only when they do not change requirements, architecture, security boundaries, or acceptance criteria.
- The story's implementation approval is separate from schema/design approval, migration execution, acceptance, and release approval.
- The owner makes roadmap changes. A proposal must state reason, alternatives, impact, and recommendation, and wait for explicit approval.
- Record rejected proposals and the rationale; do not erase them or silently retry them as decisions.

## Preservation and stop rules

Inspect before editing. Preserve modified, untracked, ignored, backup, and user-created work. Do not reset, clean, stash, force-checkout, delete, replace, or overwrite it. Stop on ambiguity, contradiction, required scope expansion, unplanned migration, material dependency/infrastructure impact, or necessary removal. State the problem, impact, options, and recommendation and wait for the owner.

## Project-specific approved boundaries

The current approved architecture baseline is brownfield, single-organization-per-workspace in Phase 1, with existing `User.organizationId` and RBAC retained. Phase 1 AI is assistive only. Cross-organization access, Agentic AI, and owner-confirmed deferred capabilities require separate approval. AUD-FUN-01 authorizes only its Function/FunctionCodeSequence schema and additive migration scope; later Function Management stories are not authorized by it.
