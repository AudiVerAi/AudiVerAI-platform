# ADR-AR-09 — Notifications, integrations, reporting, and operations

- **Status:** Finalized in Architecture Baseline v1.0; individual approval record/date/signatory not supplied.
- **Source:** [Architecture Baseline v1.0](../overall-product-architecture-baseline.md), Review 9; original source: [`AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx`](../../source-material/AudiVerAI_Overall_Product_Architecture_Engineering_Baseline_v1.0.docx), section 12.

## Context

The baseline specifies notification channels, preferences, reminders, reporting/export scope, and durable background processing. It distinguishes the notification outbox from the job-processing mechanism.

## Decision

Provide in-app and email notifications. Users may configure non-critical preferences; mandatory security and approval notices remain protected. Support upcoming and overdue reminders with configurable intervals and organization time-zone awareness. Use an email-provider abstraction and select one initial provider. Calendar integration is deferred from Phase 1.

Provide core operational and audit reports, with PDF and Excel/CSV exports. Enforce permissions and use approved audit information. Use durable notification outbox records and a persistent job-processing mechanism with delivery state, idempotency, bounded retry, failure handling, monitoring, and controlled reprocessing. Notification failures must not roll back business transactions. Cancel or supersede obsolete reminder jobs after plan cancellation or schedule changes.

## Rationale

The baseline distinguishes durable business notification events from asynchronous job execution, but supplies no separate rationale for the full notification/reporting choices. No additional rationale is inferred.

## Alternatives considered

No evaluated alternatives are documented. Calendar integration is explicitly deferred; that does not establish a comparative evaluation.

## Consequences and mandatory constraints

- Provide notification-center read/unread status and history, and track delivery status independently for each channel.
- Mandatory security and approval notices are independent of ordinary preferences.
- Report scope includes programme status/function coverage/cycles; planned, scheduled, rescheduled, and cancelled audits; ongoing/completed progress; findings by category/severity/status; evidence review states; completion trends; and overdue audits.
- Exports enforce permissions; large exports may run asynchronously.
- Persist job status and execution metadata, ensure idempotent execution and prevent duplicate side effects, use bounded retries and terminal-failure/dead-letter handling, monitor work, and support controlled reprocessing.
- Background processing includes email/in-app notifications, reminders, overdue checks, evidence scanning, report generation, and authorized AI processing.
- The outbox is the durable record of business notification events; the job mechanism executes delivery and other asynchronous work. They are not interchangeable.

## Deferred capabilities

Calendar integration is deferred from Phase 1. The baseline leaves provider selection to a later explicit choice of one initial email provider; it does not name or approve a provider.

## Approval record

The canonical baseline marks Review 9 finalized. No separate signed decision record, individual approval date, or signatory was supplied. See `docs/approvals/decision-and-approval-register.md`.
