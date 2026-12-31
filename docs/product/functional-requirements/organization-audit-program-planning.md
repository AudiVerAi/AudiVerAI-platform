# Organization, Audit Program & Audit Planning Requirements

**Source:** [`AudiVerAI_Organization_Audit_Program_and_Planning_Requirements.docx`](../../source-material/AudiVerAI_Organization_Audit_Program_and_Planning_Requirements.docx)  
**Source version/date/status:** Not stated in the document.  
**Integration status:** Requirements source; not independently labeled approved.

The source describes organization configuration through audit cycles, functions, representatives, programmes, plans, and email notifications. Its stated immediate workstream ends after the audit plan is saved and required notifications are dispatched. It also describes checklist/execution work as a later phase.

## Requirements retained as source

- Organization-owned functions and configurable audit cycles.
- Function representative assignments with historical context.
- Programme entries with function-specific frequency.
- Occurrence/plan association, auditor and auditee assignment, schedule validation, and notification delivery history.
- Backend authorization, organization scoping, server-side validation, and preservation of planning history.

## Decisions governed by the later Architecture Baseline

- One organization per workspace in Phase 1; retain `User.organizationId` and current RBAC. Generic references to multiple organizations do not authorize memberships or cross-organization access.
- Audit planning is occurrence-driven. Programme finalization creates occurrences; one active plan is associated with an occurrence, and historical schedule/plan states are preserved.
- Organization Head approval is required under the finalized planning workflow. The source's “authorized planner” alternatives and open questions do not replace the later decision.
- The approved workflow has no draft plan; submission creates pending approval, and approval finalizes/schedules the exact version. See Architecture Baseline Review 2 and Review 4.
- Notification failure must not roll back a saved/finalized plan. Email/in-app notification and durable retry decisions follow Review 9.

The source contains no stable requirement IDs. Until owner-approved IDs are assigned, trace to its numbered sections (3–10, 14–19) rather than inventing source IDs. It does not authorize any implementation by itself.
