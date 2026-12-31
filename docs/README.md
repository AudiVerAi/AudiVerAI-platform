# AudiVerAI documentation index

This index defines the authority and location of project documentation. Original source files are preserved in `source-material/`; integrated Markdown records identify their sources and do not silently change source status.

## Authority

1. Explicit project-owner decisions and approvals recorded in `approvals/`.
2. The latest owner-approved product roadmap. The current integrated plan records the owner-directed Phase 1A/1B planning target and 16 January 2027 Phase 1A deadline; feature implementation still requires exact story/batch authorization.
3. Approved functional requirements and SDDs, with story-level implementation authorization recorded separately.
4. `architecture/overall-product-architecture-baseline.md` and its nine decision records. This is the canonical consolidated record of Architecture Reviews 1–9.
5. BMAD epics/stories and implementation records, which must refer to the governing requirements and approvals.
6. Implementation, verification, acceptance, and release evidence. Evidence describes what was actually done and verified.
7. Drafts, historical sources, recommendations, and AI-generated material. These are not approvals.

Conflicts are not silently resolved. The owner decides changes to requirements, scope, roadmap, architecture, security, or implementation authorization. The Architecture Baseline supersedes older greenfield and pending-technology statements in the PDS and architecture discussion notes. The original v1.0 plan sequence is retained as historical source; the owner-directed Phase 1A/1B revision is the current planning target, not story implementation approval.

## Document map

**RBAC architectural reference:** [AudiVerAI RBAC Specification v1.0](engineering/rbac-specification.md). RBAC-01 records its approval as a documentation-only architectural reference with stated provenance limits; RBAC-02 records later policy clarifications. The specification's future-state matrix is Proposed and does not grant permissions or authorize implementation.

| Area | Canonical location |
|---|---|
| Source originals and provenance | `source-material/README.md` |
| Owner-approved Phase 1A/1B planning target | `product/overall-product-development-engineering-plan.md` |
| Functional requirements and AUD-FUN-01 scope | `product/functional-requirements/` |
| Architecture baseline and decisions | `architecture/` |
| Engineering workflow, IDLC, SDD and templates | `engineering/` |
| BMAD project guidance and setup state | `bmad/project-configuration-and-guidance.md` |
| Approvals, decisions, and document change history | `approvals/` |
| Requirement/story/test evidence mapping | `traceability/requirements-to-stories-tests-matrix.md` |
| BMAD-generated epics, stories, plans and reviews | `_bmad-output/` (configured, not yet populated; create artifacts only for an authorized work item) |

The root [AGENTS.md](../AGENTS.md) governs Codex across the repository. [server/AGENTS.md](../server/AGENTS.md) remains the unchanged server-specific supplement.

`requirements/` is a retained, empty legacy folder. The canonical location for functional requirements and SDDs is `product/functional-requirements/`; do not create parallel copies under `requirements/`.

## Status vocabulary

Use **Proposed**, **Approved**, **In progress**, **Implemented**, **Tested**, **Accepted**, **Released**, **Superseded**, **Historical**, **Unknown**, or **Pending evidence**. A document's status does not imply that its described implementation exists. A story's approval does not authorize another story or a later gate.
