# ADR-AR-08 — Security, infrastructure, and deployment

- **Status:** Finalized in Architecture Baseline v1.0; individual approval record/date/signatory not supplied.
- **Source:** [Architecture Baseline v1.0](../overall-product-architecture-baseline.md), Review 8; original source: [`AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx`](../../source-material/AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx), section 11.

## Context

The baseline establishes security controls and target infrastructure for a brownfield Phase 1 modular monolith. It records target decisions, not evidence of implementation.

## Decision

Require MFA for privileged users, including Organization Head and privileged administrators. Retain existing permission-based RBAC and strengthen enforcement and permission granularity. Enforce server-side authorization for every protected operation, nested resource, evidence download, and AI request.

Use secure cookie-based sessions with HttpOnly, Secure, appropriate SameSite settings, refresh rotation/revocation, and CSRF protection where applicable. Use a managed production database with private access and least privilege; Docker MySQL is appropriate for development/testing. Use a storage-provider abstraction and private local storage initially; cloud object storage may be selected later. Use a Docker-based modular monolith; Phase 1 does not require Kubernetes or microservices. Configure Development, Testing, Staging, and Production separately. Use centralized structured logs, metrics, health monitoring, and operational alerts.

## Rationale

The baseline provides selected controls and deferred choices but no separate rationale. No additional rationale is inferred.

## Alternatives considered

The baseline does not document evaluated alternatives. Kubernetes and microservices are explicitly not required for Phase 1; this is not recorded as a comparative evaluation.

## Consequences and mandatory constraints

- Validate DTOs/inputs; apply request-size limits, rate limiting, secure headers, explicit CORS, and safe exception handling.
- Use strong password hashing, secure recovery flows, and brute-force protections.
- Separate credentials, storage, and endpoints per environment; keep secrets out of source and container images.
- Use TLS in transit and encryption at rest for databases, backups, and evidence.
- Maintain automated backups, defined retention, and tested restore procedures.
- Use pinned/minimal container images, non-root execution, health checks, and vulnerability scanning.
- Logs must not contain passwords, tokens, raw evidence, or unnecessary sensitive data. Operational logs do not replace append-only business audit history.
- These are architecture constraints, not permission to change implementation, dependencies, or infrastructure without approval.

## Deferred selections and capabilities

Backup RPO, RTO, frequency, and retention; hosting provider and region; production secrets-management service; malware-scanning engine and failure handling; monitoring/logging/metrics platform; cookie domain, SameSite policy, CSRF mechanism; and frontend/backend deployment topology remain unresolved selections. Phase 1 Kubernetes and microservices are not required.

## Approval record

The canonical baseline marks Review 8 finalized. It does not supply individual approval dates or signatories. Listed unresolved selections remain open and are not inferred as approved. See `docs/approvals/decision-and-approval-register.md`.
