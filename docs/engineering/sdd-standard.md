# AudiVerAI Specification-Driven Development standard

An SDD is the testable contract for an approved requirement/story. Its depth is proportionate to risk; cross-module, security, API, and data-model work requires a full specification. A proposed SDD is not implementation authorization.

## Required SDD content

- Stable ID, title, owner, version, status, source, related requirement/roadmap/ADR/story IDs, and approval record.
- Problem, outcome, actors, roles, organization/data boundaries, preconditions, and explicit in/out scope.
- Main/alternate/failure workflows, states, business rules, validation, concurrency, and edge cases.
- Data entities, ownership, relationships, constraints, indexes, history implications, migration/recovery plan when applicable.
- API contracts: route/method, request/response, permissions, validation, errors, compatibility, idempotency.
- Frontend routes/components and loading, empty, error, success, accessibility, and permission states where applicable.
- Security/privacy, audit history, evidence handling, AI provider exposure, notifications/jobs/retries where applicable.
- Testable acceptance criteria with unit, integration, API, E2E, security/negative, regression, and migration tests as appropriate.
- Dependencies, risks, rollout/rollback, observability, documentation updates, and unresolved decisions.

## Roadmap and batch traceability

For Phase 1 work, each SDD records the roadmap part (1A or 1B), milestone/window, feature, stable requirement/story IDs, and proposed batch ID. Identify dependencies and exact acceptance criteria/tests. AI implementation belongs to Phase 1B after Phase 1A acceptance unless the owner explicitly approves a specific dependency.

The batch approval record enumerates each SDD/story version, approved scope, acceptance criteria, implementation boundaries, and any separately approved architecture/schema/API/security decisions. An SDD, roadmap entry, or batch plan alone is not implementation authorization. Batch authorization cannot be applied to an unlisted story or used to infer approval for migration execution, acceptance, deployment, or release.

Maintain requirement-to-story-to-code-to-test traceability for every batch. Keep planned, implemented, tested, accepted, and released states separate and link actual evidence; never fill missing links with inferred approvals or test results.

## Story readiness and completion

**Ready:** approved source requirement and scope exist; existing implementation and user changes were inspected; behavior, acceptance criteria, security/data/API impacts and tests are clear; required approvals are recorded; no blocking decision is unresolved.

**Done:** approved acceptance criteria are met; changes are within scope; relevant tests/reviews are actually run and recorded; user work is preserved; security and regression gaps are disclosed; documentation and traceability match delivered behavior; owner/reviewer accepts. Commit, push, migration execution, deployment, and release remain separate approvals.

## Status discipline

Distinguish Proposed, Approved, In progress, Implemented, Tested, Accepted, and Released. A test plan is not test evidence. A migration file is not evidence a migration was applied. A user-reported applied status may be recorded with its provenance but must not be presented as independently verified.
