# ADR-AR-04 — Audit planning and scheduling

- **Status:** Finalized in Architecture Baseline v1.0; individual approval record/date/signatory not supplied.
- **Source:** [Architecture Baseline v1.0](../overall-product-architecture-baseline.md), Review 4; original source: [`AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx`](../../source-material/AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx), section 7.

## Context

The baseline specifies a controlled approval and scheduling lifecycle for audit plans, including authority, version integrity, cancellation history, and notifications.

## Decision

Plans require Organization Head approval. A planner cannot approve their own plan by default. Assign one lead auditor and allow additional auditors. Select the auditee manually from eligible function representatives. The workflow has no draft plans: submission creates a pending-approval plan; approval finalizes and schedules it.

## Rationale

The baseline does not state a separate rationale for the approval model. No additional rationale is inferred.

## Alternatives considered

No evaluated alternatives are documented in the baseline.

## Consequences and mandatory constraints

- Approval applies to the exact plan version; material changes require approval again.
- Approvers may approve, return, or reject, but must not silently edit submitted plans.
- Cancellation preserves the cancelled plan, history, and Audit record; the occurrence returns to planning.
- Notify the lead auditor, additional auditors, selected auditee, and Organization Head as appropriate.
- Notification delivery failure must not undo the saved plan.

## Deferred capabilities

No additional capability is explicitly deferred in Review 4.

## Approval record

The canonical baseline marks Review 4 finalized. No separate signed decision record, individual approval date, or signatory was supplied. See `docs/approvals/decision-and-approval-register.md`.
