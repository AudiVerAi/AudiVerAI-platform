# ADR-AR-02 — Audit occurrences and planning model

- **Status:** Finalized in Architecture Baseline v1.0; individual approval record/date/signatory not supplied.
- **Source:** [Architecture Baseline v1.0](../overall-product-architecture-baseline.md), Review 2; original source: [`AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx`](../../source-material/AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx), section 5.

## Context

The baseline defines an occurrence-driven chain connecting finalized audit programmes to planning and execution, while preserving prior schedules and valid historical audits.

## Decision

Finalizing an audit programme generates audit occurrences. Maintain one active plan per occurrence. Create the Audit execution record when the plan is finalized and scheduled following approval. Resolve the current function representative when a plan is created and snapshot the selected auditee. Keep existing `AuditScopeRevision` associated with `Audit`.

## Rationale

The baseline records the decisions and required history but does not state a separate rationale. No additional rationale is inferred.

## Alternatives considered

No evaluated alternatives are documented in the baseline.

## Consequences and mandatory constraints

- Preserve cancelled and superseded plan history and every previous schedule version when an audit is rescheduled.
- Later representative changes must not rewrite scheduled plans.
- Notification failure must not roll back a saved or finalized plan.
- Historical audits without occurrence records remain valid; do not fabricate legacy occurrences.
- The logical chain is `AuditProgramme → ProgrammeFunctionEntry → AuditOccurrence → AuditPlan → Audit`.
- Inspect existing schema and migrations before selecting physical schema or migration changes; those changes require applicable approval.

## Deferred capabilities

No additional capability is explicitly deferred in Review 2. Physical schema and migration strategy are unresolved implementation choices, not approved design details.

## Approval record

The canonical baseline marks Review 2 finalized. No separate signed decision record, individual approval date, or signatory was supplied. See `docs/approvals/decision-and-approval-register.md`.
