# AudiVerAI Automated Engineering Workflow

**Governance status:** Owner-approved approach and approval controls, based on the explicit project instructions and the source-authority decisions in the approval register.  
**Source workflow document:** [`AudiVerAI_Automated_Engineering_Workflow_BMAD_SDD_IDLC_v1.0.docx`](../source-material/AudiVerAI_Automated_Engineering_Workflow_BMAD_SDD_IDLC_v1.0.docx), v1.0 dated 12 Dec 2026. Its status remains a workflow design; it does not claim tooling is configured.

IDLC governs stages and approval gates. SDD defines approved behavior and verification contracts. BMAD structures discovery, analysis, planning, story creation, implementation assistance, and review. Codex follows repository instructions and owner authorization. Automated checks provide evidence, not product approval.

## Phase 1 delivery and batch mode

The current plan targets a complete, tested Phase 1A MVP by **16 January 2027**. AI implementation is Phase 1B after Phase 1A acceptance and is not a Phase 1A dependency unless the owner separately approves one. Follow the milestone sequence and exit evidence in the roadmap; do not independently reorder or silently cut scope.

BMAD may plan related stories together as one delivery batch to reduce repeated planning. Before implementation, the durable batch authorization must enumerate every included story/version, exact scope and acceptance criteria, relevant SDDs, files/modules, dependencies, and test expectations. One explicit owner approval authorizes only the enumerated stories and criteria. It does not cover adjacent work or unlisted changes. Material architecture, schema, migration execution, security/RBAC, API, infrastructure, dependency, and release decisions retain their separate approvals. Minor implementation choices may proceed within the approved batch without another approval only while they preserve approved contracts and boundaries.

Implement related backend, frontend, documentation, and tests together where the approved batch requires them. Do not execute a migration merely because a batch includes schema work: migration design and execution remain separately authorized. Run one consolidated verification/review across the batch, record actual evidence per story/acceptance criterion, and obtain explicit owner acceptance. Unexpected scope stops the affected work.

## Work-item flow

1. **Intake:** Identify the owner request, Phase 1A/1B boundary, current roadmap milestone, batch, each authorized story, requirements, and explicit in/out-of-scope boundaries.
2. **Discovery:** Inspect the current working tree, relevant implementation, tests, dependencies, source decisions, and user changes.
3. **Specification:** Prepare or update the SDD, workflows, contracts, permissions, acceptance criteria, and test cases. Mark unresolved decisions.
4. **Impact/design:** Document files/modules, data/API/UI/security/history/compatibility effects, risks, and migration/rollback design where relevant.
5. **Authorization:** Present a bounded batch plan. Wait for explicit owner approval covering every listed story/version, scope, and acceptance criterion. Migration execution and other material decisions remain separately gated.
6. **Implementation:** Change only listed stories and approved tests/docs. Preserve unrelated work. Stop on a material surprise or conflicting requirement.
7. **Verification:** Run relevant existing checks for the integrated batch when authorized. Record exact commands, results, failures, skips, and limitations against criteria.
8. **Review and acceptance:** Conduct one consolidated review across the batch for scope, authorization, regressions, security, and evidence. The owner/reviewer accepts; an agent cannot self-accept.
9. **Documentation/traceability:** Update decisions, implementation records, source specifications, tests, and requirement-to-story-to-code-to-test links to match verified behavior.
10. **Release:** Commit, push, deploy, production operations, and migration execution require separate explicit approval.

## Gate meanings

| Gate | Evidence | Decision |
|---|---|---|
| G0 Scope | Objective, Phase 1 part/milestone, batch ID, every story, and in/out scope | Owner approves the enumerated batch and priority; no unlisted story is covered |
| G1 Specification | Requirements, contract, acceptance criteria, tests | Owner/authorized reviewer approves expected behavior |
| G2 Design/impact | Architecture, API/schema/security/data impact, recovery plan | Owner and appropriate technical/security reviewer approve material choices |
| G3 Implementation | Bounded batch plan, exact stories/criteria, files/modules, and dependencies | Explicit authorization for the listed batch; material decisions remain separately gated |
| G4 Verification | Integrated batch test/build/security/review evidence mapped to each criterion | One consolidated review; owner/reviewer accepts results; unresolved failures block completion |
| G5 Release | Release checklist, backup/rollback/monitoring evidence | Separate approval for migration, commit/push, deployment, or production change |

Approval at one gate does not imply approval at another. Approval of a specification does not authorize a migration or production change. A BMAD workflow state does not constitute owner approval.

## Status and evidence

Use Proposed, Approved, In progress, Implemented, Tested, Accepted, Released, Superseded, Unknown, or Pending evidence. Never infer implementation from a design, DTO, route, mock, migration file, or UI. Record evidence against stable requirement/story/test IDs. A blocked test is not a pass.
