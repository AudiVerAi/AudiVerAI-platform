# BMAD project configuration and guidance

## Installed and project setup status

BMAD Core Tools, Method, and Toolsmith 7.2.1 skills are discoverable under `.agents/skills`. The supported setup completed successfully on 14 December 2026; `setup.py --status` reports `current: true`, all three modules at 7.2.1, no pending questions, and no local setup problems. `skills-lock.json` and installed skills were not modified by setup. Remote version checks were blocked by network policy (`could-not-check`), so this records the installed versions and local status, not a current upstream comparison.

The owner confirmed these settings before setup:

- `modules.method.repo_topology = "monorepo"` (one repository contains the client, server, and supporting project files).
- `modules.core-tools.design_system = ""` (unset; the PDS remains draft and no approved design system path was selected).

The supported setup created `_bmad/config.toml`, `_bmad/custom/.gitignore`, `_bmad/render/.gitignore`, `_bmad/custom/rules.toml`, and `_bmad/custom/bmad-state.user.toml` (ignored onboarding state). It also generated:

- `_bmad/scripts/`: `bmod_utils.py`, `config_utils.py`, `detect_env.py`, `frontmatter.py`, `knowledge.py`, `list_templates.py`, `render_skill.py`, `resolve_config.py`, `resolve_customization.py`, `roster.py`, and `setup_check.py`.
- `_bmad/method/scripts/`: `frontmatter.py`, `spec_lint.py`, and `tickets.py`.

These are runtime/configuration files, not product implementation. A temporary answer file `.bmad-help-setup-modules.toml` was created for setup and removed immediately after the successful run.

The supported `_bmad/custom/rules.toml` customization is schema-validated for the customized agent/workflow surfaces. Project guidance applies to all BMAD skills through root `AGENTS.md`. The custom rules inject context into configurable agents and workflows and add targeted preflight rules for implementation, unattended implementation, QA test generation, and project-context changes.

### File-writing workflow coverage and limits

- Configurable agents and authoring/review workflows receive the common preservation, proposal-status, and approval guidance through custom rules: `bmad-advanced-elicitation`, all `bmad-agent-*` agents, `bmad-brainstorming`, `bmad-build`, `bmad-build-auto`, `bmad-code-review`, `bmad-deep-recon`, `bmad-facilitate`, `bmad-forge-idea`, `bmad-ingest`, `bmad-party-mode`, `bmad-project-context`, `bmad-qa-generate-e2e-tests`, `bmad-retrospective`, `bmad-review`, and `bmad-toolsmith`. `bmad-walkthrough` receives governance facts and a file-review preflight through its supported workflow customization surface.
- `bmad-build` and `bmad-build-auto` require a durable approval record naming the exact story/version, scope, and acceptance criteria. An unattended run must halt if that evidence is absent, ambiguous, stale, or inconsistent. A ticket's ready status is not approval.
- `bmad-qa-generate-e2e-tests` is restricted to approved test scope and test files; it must report discovered product defects rather than modify product code.
- `bmad-project-context` must inspect and preserve all existing root and nested `AGENTS.md` files. Changing any project-wide instructions requires explicit owner approval for the exact proposed diff.
- The installed `bmad`, `bmad-customize`, `bmad-eval`, and `bmad-shard-pro` skills do not expose the activation/preflight fields needed for these custom rules in their installed schemas. Root `AGENTS.md` remains the Codex-level instruction for them; the upstream skills were not modified. Their use for project writes therefore still depends on Codex following root instructions.

All of these controls are prompt-level instructions. BMAD setup and customization provide no verified technical authorization barrier that prevents an agent from attempting an unauthorized write. The owner and Codex runtime must enforce approval decisions; no status, workflow, ready ticket, or generated artifact is itself approval.

## Operating rules for BMAD agents/workflows

- Treat [the architecture baseline](../architecture/overall-product-architecture-baseline.md) as the architecture authority and [the development plan](../product/overall-product-development-engineering-plan.md) as the owner-approved Phase 1A/1B planning target, with a 16 January 2027 Phase 1A deadline. Roadmap inclusion is not implementation authorization; AI implementation remains Phase 1B unless a specific dependency is separately approved.
- Use BMAD to plan related stories as a bounded delivery batch. The durable owner-approval record must enumerate each story/version, scope, acceptance criteria, and approved files; one batch approval covers only that list. Keep material architecture, schema/migration execution, security/RBAC, API, infrastructure, dependency, acceptance, and release approvals at their existing separate gates.
- Read the applicable SDD, approved story, current repository state, and approval record before implementation planning.
- Produce proposals and bounded implementation plans; do not treat BMAD workflow state or generated artifacts as human approvals.
- Implement only an explicitly authorized story. AUD-FUN-01 does not authorize later Function Management stories.
- Stop at unresolved conflicts, required material changes, migrations, release operations, or scope expansion.
- Preserve all existing user work and report real test evidence only.

## Expected relationship

IDLC controls entry/exit gates and approvals; SDD controls expected behavior and test contracts; BMAD structures analysis, architecture, story planning, implementation assistance, and review; Codex obeys repository `AGENTS.md`; automated tests provide verification evidence. Human approval remains separate at each gate. These are project rules, not guarantees enforced by BMAD alone.
