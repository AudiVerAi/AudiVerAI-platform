# AUD-FUN-01 — Function schema and additive migration

**Related source:** [`AudiVerAI_Function_Management_SDD_BMAD_Stories_v1.1.docx`](../../../source-material/AudiVerAI_Function_Management_SDD_BMAD_Stories_v1.1.docx), story AUD-FUN-01, plus [`AUD-FUN-01_implementation_notes.md`](../../../source-material/AUD-FUN-01_implementation_notes.md).  
**Owner authorization:** AUD-FUN-01 is separately approved for Function and FunctionCodeSequence schema and migration work. Approval date is not stated in the supplied record.  
**Implementation status:** Owner reports the migration was applied and migration status verified up to date. No database operation was performed for this documentation work.  
**Verification status:** Migration files are present; automated schema validation, generation, and rehearsal evidence in the source package is marked unverified/not run. Do not claim those checks passed.

## Approved scope

- Add organization-owned `Function` with `FunctionStatus`, optional same-organization parent relation, and organization-scoped unique `(organizationId, code)` constraint.
- Add `FunctionCodeSequence`, one sequence record per organization.
- Use an additive migration that creates only these new tables, indexes, and foreign keys and preserves existing records and migration history.
- Preserve existing global `ReferenceSequence` behavior.

## Explicit exclusions

This authorization does not include a code allocator/service, CRUD APIs, frontend pages, representative assignments, `ProgrammeFunctionEntry`/programme coverage, audit cycles, permission seeding, or migration execution beyond the owner-reported prior application. AUD-FUN-02 through AUD-FUN-12 in SDD v1.1 remain proposals unless separately approved.

## Source and repository references

- Current model: `server/prisma/schema.prisma` (`Function`, `FunctionCodeSequence`).
- Additive migration: `server/prisma/migrations/20261212160000_add_function_catalogue/migration.sql`.
- The implementation package notes state that its package did not execute the migration and that Prisma format/validate/generate and migration rehearsal were not verified in that execution. The later owner-reported applied status supersedes the package's earlier migration-status snapshot; it does not create test evidence.

This integration record limits the approved story. It does not expand or replace the source SDD/story pack.
