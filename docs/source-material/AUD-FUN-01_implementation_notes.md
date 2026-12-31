# AUD-FUN-01 implementation package

## Scope implemented
- Added `FunctionStatus` (`ACTIVE`, `INACTIVE`).
- Added the organization-owned `Function` Prisma model.
- Added organization-scoped uniqueness for `(organizationId, code)`.
- Added composite same-organization parent/child relation.
- Added `FunctionCodeSequence`, one counter per organization.
- Added an additive MySQL migration creating only `Function` and `FunctionCodeSequence` and their indexes/foreign keys.

## Deliberately not implemented
- No code allocator/service/API (AUD-FUN-02 / AUD-FUN-03).
- No representative assignments.
- No programme-function coverage.
- No audit cycles.
- No frontend pages.
- No seed permission changes.
- No existing migration edits.
- No database migration execution.
- No changes to the existing global `ReferenceSequence`.

## Review of migration SQL
The migration contains only:
- `CREATE TABLE Function`
- `CREATE TABLE FunctionCodeSequence`
- indexes/unique indexes on the new tables
- foreign keys from the new tables to `Organization` and from `Function` to its same-organization parent.

It contains no `DROP`, `DELETE`, `UPDATE`, `TRUNCATE`, or alteration of existing tables.

## Verification status
- Repository source inspection: completed against the uploaded archive snapshot.
- Original Git state: inventoried; numerous pre-existing modified and untracked files were present. None were modified by this package.
- Database migration status: user supplied local output showing 7 migrations found and schema up to date before this new migration was added.
- Prisma `format`, `validate`, and client generation: NOT verified in this execution environment because Prisma attempted to download its schema engine and network access was unavailable.
- Migration rehearsal: NOT run.
- Real database: NOT changed.

## Required local verification before migration execution
From `C:\audiverai\server`:
1. `npx prisma format`
2. `npx prisma validate`
3. `npx prisma generate`
4. Review `git diff -- prisma/schema.prisma prisma/migrations`
5. Review the new SQL and confirm the pending migration is exactly the new additive migration.

Do not run `prisma migrate deploy`, `prisma migrate dev`, `prisma db push`, or reset as part of this package. Migration execution is a separate approval gate and must follow a verified backup/restore and disposable-database rehearsal.
