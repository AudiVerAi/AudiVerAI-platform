# AudiVerAI agent governance

These instructions apply throughout the repository. Read [the documentation index](docs/README.md), the current roadmap, the applicable functional requirements and SDD, the relevant architecture decisions, and the approved story before proposing implementation.

## Authority and approvals

- The project owner has final authority over product requirements, scope, priorities, architecture, technology, database design, security, and release decisions. AI analysis and BMAD artifacts are proposals until the owner approves them.
- [The Product Development & Engineering Plan](docs/product/overall-product-development-engineering-plan.md) contains the owner-approved Phase 1A/1B planning target, including the 16 January 2027 Phase 1A deadline. Follow its current sequence; roadmap inclusion still does not authorize implementation. Confirm the exact approved story/batch and acceptance criteria before work. AI implementation is deferred to Phase 1B unless separately approved as a Phase 1A dependency.
- [The Architecture Baseline v1.0](docs/architecture/overall-product-architecture-baseline.md) is the canonical consolidated record of the nine finalized architecture reviews. Preserve its decisions. A material change requires explicit owner approval and a superseding decision record.
- Implement only the exact scope and acceptance criteria of an explicitly authorized story. Approval of a document, story, or one change does not authorize unrelated work.
- Obtain explicit approval before changing product behavior or requirements, architecture or technology, schema or migrations, API contracts, authentication/authorization/security, infrastructure/dependencies, or existing behavior materially. Commits, pushes, deployments, and production operations each require separate approval.
- Stop on ambiguous or conflicting requirements, unexpected scope, or a necessary change outside the approved story. Report the issue, impact, alternatives, and recommendation; wait for the owner.

## Brownfield preservation

- AudiVerAI is an existing brownfield product using Angular 22, NestJS 12, Prisma 7, and MySQL 8.4. Inspect existing code, schema, migrations, documentation, and Git status before planning edits.
- Preserve all tracked changes, untracked and ignored user work, backups, migrations, and existing functionality. Never assume the working tree is clean.
- Never reset, clean, stash, force checkout, delete, replace, or overwrite user work for convenience. Do not reformat unrelated files. Inspect each target and preserve its original content before editing.
- Keep [server/AGENTS.md](server/AGENTS.md) unchanged; it adds server-specific conventions and applies together with these repository-wide rules.

## Story workflow and records

Before implementation, identify the current approved roadmap milestone, requirement, SDD, story, acceptance criteria, dependencies, existing behavior, and approval record. The durable owner-approval record must identify the exact story/version, approved scope, and acceptance criteria. Verify the proposed plan against that record. Do not infer approval from roadmap inclusion, SDD existence, ticket readiness/status, BMAD state, or approval of another story. If the record is missing, ambiguous, stale, or inconsistent, stop without implementation edits and request a decision. Prepare a bounded implementation plan and obtain the required explicit authorization.

Unattended implementation follows the same evidence gate. It may proceed only when the recorded approval covers the exact story, scope, and acceptance criteria; it must halt when those are absent or unclear and must never expand scope. Approval to implement does not approve material architecture, database/schema, migration, security/authentication/RBAC, API, dependency, infrastructure, substantial removal, or behavior changes. Those decisions and actions require their own explicit owner approval. Destructive Git commands, commits, pushes, deployments, and production operations also require separate explicit authorization.

QA test-generation work must be scoped to an approved story and its criteria. It may change only the expressly approved test files; a discovered product defect is reported for a separate decision, not fixed as part of test generation. Project-context workflows must inspect and preserve root and nested AGENTS instructions, including `server/AGENTS.md`; changing project-wide instructions requires explicit owner approval for the proposed diff.

AUD-FUN-01 is limited to its approved Function and FunctionCodeSequence schema/migration scope; it does not authorize CRUD APIs, code allocator services, representatives, programme coverage, audit cycles, or frontend pages.

Record decisions, approvals and rejections, implementation changes, test evidence, acceptance, and release status. Maintain requirement-to-story-to-code-to-test traceability. Update documentation alongside approved implementation. Distinguish proposed, approved, in progress, implemented, tested, accepted, and released. Never describe a proposed or unverified capability as complete.

## Verification and sensitive operations

- Use the existing project testing infrastructure. Run relevant checks only in an authorized work item; report actual commands, results, failures, skips, and limitations. Never claim a check passed unless it was run.
- Include relevant regression, API, integration, end-to-end, security, and negative-authorization checks. Schema changes require approved design, migration review, and separately authorized migration execution.
- Do not expose secrets, environment values, credentials, private keys, tokens, or production data in output or generated documents.
- Do not install or change dependencies, modify infrastructure, operate on a database, commit, push, deploy, or perform production operations without the applicable explicit approval.

## BMAD

BMAD module setup/update/repair, module or skill installation, and changes to BMAD configuration require explicit owner authorization. Do not modify installed upstream skill files or `skills-lock.json` without separate explicit approval.

Use the installed BMAD skills to structure analysis, specifications, stories, implementation plans, and reviews. BMAD output or workflow status does not itself approve requirements, architecture, scope, implementation, migrations, or release. These root instructions apply to every BMAD skill invoked in this repository, including skills without a supported project-customization surface. Follow [project BMAD guidance](docs/bmad/project-configuration-and-guidance.md) and `_bmad/custom/rules.toml` where available. Custom rules are prompt-level guidance, not a technical authorization barrier.
