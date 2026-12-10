@AGENTS.md

# Working on M&Co Gaming Café OS

Read `docs/ARCHITECTURE.md` and `docs/SECURITY.md` before changing code. Build one milestone at a time (`docs/ROADMAP.md`).

## Non-negotiables

- Multi-tenant: every tenant-owned table has `tenant_id`, RLS enabled, minimal grants, and pgTAP isolation tests.
- Authorization in two layers: `tenantAction({ permission })` / `requirePermission` in code AND `private.has_permission` in RLS.
- Business logic lives in `src/modules/<m>/domain|services` or Postgres functions, never in components.
- Money is integer paise. Financial and audit tables are append-only; corrections are reversing entries.
- Secrets stay server-side (`src/server/**`, `import "server-only"`). `createAdminClient()` only with its own authz + audit.
- New permission keys: add to `src/server/authz/permissions.ts` AND a new SQL migration (catalog-sync test enforces it).
- Never mark a module `live` in `src/modules/registry.ts` until its backend and permission tests pass.
- Never edit a merged migration; add a new one. Regenerate types with `pnpm db:types`.
- Placeholder screens use `ComingSoon` / disabled nav, never buttons that pretend to work.

## Before opening a PR

`pnpm check && pnpm test:db && pnpm build && pnpm test:e2e`
