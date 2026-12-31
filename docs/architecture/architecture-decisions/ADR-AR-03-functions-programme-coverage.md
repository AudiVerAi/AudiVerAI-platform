# ADR-AR-03 — Function management and programme coverage

- **Status:** Finalized in Architecture Baseline v1.0; individual approval record/date/signatory not supplied.
- **Source:** [Architecture Baseline v1.0](../overall-product-architecture-baseline.md), Review 3; original source: [`AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx`](../../source-material/AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx), section 6. AUD-FUN-01 implementation scope is separately recorded in [`AUD-FUN-01-SDD.md`](../../product/functional-requirements/function-management/AUD-FUN-01-SDD.md).

## Context

The baseline calls for configurable organization functions, historical representative assignments, explicit programme coverage, and distinct programme cycles and frequencies. It also requires preservation of ambiguous legacy coverage.

## Decision

Functions are configurable organization-owned records, not hardcoded departments. Support parent-child hierarchy; allow multiple representatives with one primary at a time and multiple backups; make assignments effective-dated and historical. A function may participate in multiple programmes. `ProgrammeFunctionEntry` links a programme and function and defines frequency. Audit Cycle and Audit Frequency are separate concepts. Programme coverage selects functions explicitly; parent selection does not implicitly include children.

## Rationale

The baseline states the model and constraints but gives no separate rationale. No additional rationale is inferred.

## Alternatives considered

No evaluated alternatives are documented. Automatic descendant inclusion and automatic conversion of ambiguous legacy values are expressly disallowed behaviors, not documented evaluated alternatives.

## Consequences and mandatory constraints

- Prevent self-parenting and hierarchy cycles.
- Prevent overlapping cycles within the same programme; validate inclusively and transactionally.
- Generate suggested occurrence dates automatically, with manual adjustment during planning.
- Frequency changes after finalization must not silently regenerate or delete occurrences.
- Retain legacy free-text `ProgrammeCoverage`; do not automatically convert ambiguous records.
- Do not conflate Audit Cycle and Audit Frequency.

## Deferred capabilities and authorization boundary

The architecture baseline does not designate all function/programme capabilities as deferred, but AUD-FUN-01 separately authorizes only Function and FunctionCodeSequence schema plus its additive migration. That story does not authorize CRUD APIs, allocator services, representatives, programme coverage, audit cycles, permission seeding, or frontend pages. Other implementation requires its own approved story.

## Approval record

The canonical baseline marks Review 3 finalized. The narrower AUD-FUN-01 approval is owner-confirmed and recorded in the approval register; it does not approve the wider decision's implementation. No individual Review 3 approval date or signatory was supplied.
