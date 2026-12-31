# ADR-AR-07 — AI integration and governance

- **Status:** Finalized in Architecture Baseline v1.0; individual approval record/date/signatory not supplied.
- **Source:** [Architecture Baseline v1.0](../overall-product-architecture-baseline.md), Review 7; original source: [`AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx`](../../source-material/AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx), section 10.

## Context

The baseline scopes Phase 1 AI assistance and establishes human control, source rights, access checks, and provider-failure behavior. It distinguishes the target architecture from implemented capability.

## Decision

Phase 1 AI is assistive only and cannot autonomously perform business actions. Assistance may include summarization, extraction, scope assistance, checklist suggestions, evidence analysis, identifying missing or contradictory information, and report drafting. AI cannot independently schedule or approve audits, assign users, accept or reject evidence, create official findings, approve conclusions, or close audits.

Use a provider-independent abstraction with one initial provider implementation. Advanced RAG and broad semantic retrieval are deferred; initial processing may use explicitly selected documents and context. Use approved internal sources or approved external references with provenance, version, and licensing considerations. Check authorization before sending information to a provider; only explicitly selected evidence that passes security and access validation may be processed. Require human review and approval before AI-generated business output becomes official. Distinguish generated, reviewed, accepted, and official content. Provider failure must not disrupt the audit workflow.

## Rationale

The baseline specifies these boundaries but does not provide a separate rationale. No additional rationale is inferred.

## Alternatives considered

No evaluated alternatives are documented. Agentic AI and advanced RAG are stated as deferred capabilities, not as evaluated alternatives.

## Consequences and mandatory constraints

- Keep manual audit work available when the provider fails.
- Retain necessary operation metadata, including model/provider/version, prompt-configuration version, source references, and human decisions, while minimizing raw prompt/context retention.
- Do not promote generated content to official status without human review and approval.
- Do not infer authorization to send evidence from its presence in the application; selection, access, and security checks are required.

## Deferred capabilities

Agentic AI and autonomous business actions, advanced RAG, broad semantic retrieval, predictive analytics, advanced risk forecasting, and advanced AI-driven insights.

## Approval record

The canonical baseline marks Review 7 finalized. No separate signed decision record, individual approval date, or signatory was supplied. See `docs/approvals/decision-and-approval-register.md`.
