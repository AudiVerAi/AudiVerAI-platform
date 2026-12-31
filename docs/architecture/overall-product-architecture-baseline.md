# Overall Product Architecture & Engineering Baseline v1.0

**Source version/date:** v1.0, 12 Dec 2026.  
**Authority:** Owner-designated canonical consolidated record of the nine finalized architecture reviews.  
**Original:** [`AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx`](../source-material/AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx)

This Markdown integration record indexes the source and its decisions; it does not claim that target capabilities are implemented. The source itself says the baseline records decisions but does not certify implementation. Review details are summarized in the linked derived ADRs. The original nine standalone review files were not supplied, so these ADRs are not represented as those originals.

## Phase 1 architecture constraints

- One organization/company per AudiVerAI workspace. Retain `User.organizationId` and the existing permission-based RBAC approach. Defer multi-organization memberships, cross-organization grants, and external organization collaboration.
- Keep the modular-monolith architecture; avoid premature microservices, Kubernetes, or other distributed infrastructure.
- Use the occurrence-driven planning model and preserve schedule, plan, audit, checklist, evidence, and activity history.
- Require Organization Head approval for audit planning and closure as specified in the baseline. The plan approver cannot approve their own plan by default.
- Evidence is private, versioned, traceable, quarantined/scanned before normal download or AI use, and scoped to its audit. Cross-audit reuse is prohibited.
- Phase 1 AI is assistive only. Human review/approval is required before generated content becomes official. Agentic AI execution and autonomous business actions are deferred.
- Preserve the baseline's security, infrastructure, notification, reporting, and operations decisions. CAPA and other owner-confirmed deferred capabilities require separate approval before implementation.

## Decision register

| Review | Derived decision record | Subject | Source status |
|---|---|---|---|
| 1 | [AR-01](architecture-decisions/ADR-AR-01-tenancy.md) | Organization and tenancy | Finalized in baseline |
| 2 | [AR-02](architecture-decisions/ADR-AR-02-audit-occurrences-planning.md) | Audit occurrences and planning model | Finalized in baseline |
| 3 | [AR-03](architecture-decisions/ADR-AR-03-functions-programme-coverage.md) | Function management and programme coverage | Finalized in baseline |
| 4 | [AR-04](architecture-decisions/ADR-AR-04-audit-planning-approval.md) | Audit planning and scheduling | Finalized in baseline |
| 5 | [AR-05](architecture-decisions/ADR-AR-05-audit-execution-lifecycle.md) | Audit execution and lifecycle | Finalized in baseline |
| 6 | [AR-06](architecture-decisions/ADR-AR-06-evidence-findings-traceability.md) | Evidence, findings, and traceability | Finalized in baseline |
| 7 | [AR-07](architecture-decisions/ADR-AR-07-ai-governance.md) | AI integration and governance | Finalized in baseline |
| 8 | [AR-08](architecture-decisions/ADR-AR-08-security-infrastructure.md) | Security, infrastructure, and deployment | Finalized in baseline |
| 9 | [AR-09](architecture-decisions/ADR-AR-09-notifications-reporting-operations.md) | Notifications, integrations, reporting, and operations | Finalized in baseline |

The derived record IDs map to the baseline's Review 1–9 numbering. The source does not state individual approval dates or signatories; none are inferred here. Implementation status must be verified separately against the repository and evidence.
