# ADR-AR-05 — Audit execution and lifecycle

- **Status:** Finalized in Architecture Baseline v1.0; individual approval record/date/signatory not supplied.
- **Source:** [Architecture Baseline v1.0](../overall-product-architecture-baseline.md), Review 5; original source: [`AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx`](../../source-material/AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx), section 8.

## Context

The baseline defines audit execution, checklist versioning, response history, findings, closure, reopening, and the relationship to future CAPA.

## Decision

The lead auditor initiates the audit; do not create a second Audit record at initiation. Support reusable versioned checklist templates and audit-specific checklist items. Existing audits retain checklist snapshots when templates change. All assigned auditors may submit checklist responses; record responder identity and history, and use concurrency controls to prevent silent overwrites.

Support structured findings: Major/Minor Nonconformity, Observation, and Opportunity for Improvement. Keep finding category, severity, and status distinct; severity rules may be configured by programme or standard. The lead auditor submits the audit for closure; the Organization Head approves or returns it. Completed audits are not freely editable. Reopening requires Organization Head approval and a reason, preserving original closure history.

## Rationale

The baseline records lifecycle decisions but provides no separate rationale. No additional rationale is inferred.

## Alternatives considered

No evaluated alternatives are documented in the baseline.

## Consequences and mandatory constraints

- Checklist template changes must not silently alter existing audit snapshots.
- Preserve responder identity/history and prevent silent response overwrites.
- Preserve original closure history on reopening.
- Prefer deriving overdue status from dates and lifecycle state.

## Deferred capabilities

CAPA is a separate future module; findings should support future linkage. This does not authorize CAPA implementation.

## Approval record

The canonical baseline marks Review 5 finalized. No separate signed decision record, individual approval date, or signatory was supplied. See `docs/approvals/decision-and-approval-register.md`.
