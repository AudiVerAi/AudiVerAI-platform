# ADR-AR-01 — Organization and tenancy

- **Status:** Finalized in Architecture Baseline v1.0; individual approval record/date/signatory not supplied.
- **Source:** [Architecture Baseline v1.0](../overall-product-architecture-baseline.md), Review 1; original source: [`AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx`](../../source-material/AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx), section 4.

## Context

The Phase 1 platform is an organization audit-management workspace. The baseline directs preservation of the existing `User.organizationId` and user-to-role model while strengthening existing RBAC.

## Decision

Support one organization/company per AudiVerAI workspace. Retain organization-based invitations, the existing organization relationship and permission-based RBAC. Defer multi-organization membership, global identity, cross-organization access grants, consultant cross-organization access, and external organization collaboration to a separately approved future phase.

## Rationale

The baseline does not provide a separate rationale beyond the stated Phase 1 boundary and retained existing model. No additional rationale is inferred.

## Alternatives considered

The baseline does not identify evaluated alternatives. The deferred capabilities above are recorded as deferred scope, not as a claim that specific alternatives were evaluated.

## Consequences and mandatory constraints

- Every organization-owned record and operation is scoped to the Phase 1 organization.
- Retain the existing `User.organizationId` and user-to-role model, subject to security review; strengthen existing RBAC.
- Keep boundaries suitable for a separately approved future multi-organization evolution.
- Do not treat future compatibility as authorization to implement deferred tenancy features.
- The decision describes target architecture; inspect the repository before claiming it is implemented.

## Deferred capabilities

Multi-organization memberships, global identity, cross-organization `AccessGrant`, consultant cross-organization access, and external organization collaboration.

## Approval record

The canonical baseline marks Review 1 finalized. No separate signed decision record, individual approval date, or signatory was supplied. See `docs/approvals/decision-and-approval-register.md`.
