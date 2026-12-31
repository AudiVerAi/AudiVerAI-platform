# ADR-AR-06 — Evidence, findings, and traceability

- **Status:** Finalized in Architecture Baseline v1.0; individual approval record/date/signatory not supplied.
- **Source:** [Architecture Baseline v1.0](../overall-product-architecture-baseline.md), Review 6; original source: [`AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx`](../../source-material/AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx), section 9.

## Context

The baseline defines evidence ownership and lifecycle, finding identity, and append-only audit history. It requires repository and policy review before implementation details are selected.

## Decision

Each evidence record belongs to one audit and may link to multiple checklist responses and findings within that audit. Cross-audit reuse is prohibited. Replacement creates a new version while preserving the original file, metadata, checksum, uploader, timestamp, and replacement reason. Validate extension, content type, and size. Upload into quarantine, scan for malware, calculate a checksum, and store privately. Scanner failure or unavailability is not a clean result; quarantined or failed files cannot be normally downloaded or sent to AI. The Lead Auditor accepts or rejects evidence; rejection requires a reason.

Keep finding category, severity, and status distinct. Finding references are unique, immutable within an audit, transactionally generated, and never reused. Maintain append-only activity history with actor, event, timestamp, affected entity, before/after values, and reason where applicable. Retention is policy-driven, supports legal holds and controlled deletion, and records deletion activity.

## Rationale

The baseline specifies controls but no separate rationale. No additional rationale is inferred.

## Alternatives considered

No evaluated alternatives are documented. Blockchain is explicitly not required; the baseline says to consider tamper-evident integrity verification for critical events. These statements do not establish that blockchain was evaluated as an alternative.

## Consequences and mandatory constraints

- Preserve version and provenance metadata and prevent cross-audit evidence reuse.
- A quarantined, failed, or unscanned file is not treated as clean or available for normal download/AI processing.
- The previously reported 10 MB upload limit remains baseline pending separate review; do not silently change it.
- Evidence access and deletion must follow the applicable audit, retention, legal-hold, and authorization policies.
- Do not implement a blockchain requirement; none is established.

## Deferred capabilities

No specific evidence capability is marked deferred in Review 6. Retention, legal holds, controlled deletion, and tamper-evident integrity details remain policy/design matters to resolve within the baseline before affected implementation.

## Approval record

The canonical baseline marks Review 6 finalized. No separate signed decision record, individual approval date, or signatory was supplied. See `docs/approvals/decision-and-approval-register.md`.
