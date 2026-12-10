# Architecture

M&Co Gaming Café OS is a multi-tenant SaaS that runs gaming cafés: stations, sessions, billing, bookings,
customers, POS, tournaments and more. This document describes how the code is organised and why.

## Shape: a modular monolith

One Next.js application, one Postgres database, clear module boundaries inside.

```
Browser (Owner / Staff / Customer / Advertiser / Platform Admin portals)
   │  HTML + React Server Components, Server Actions
   ▼
Next.js 16 App Router  (Cloudflare Workers via OpenNext)
   ├─ src/proxy.ts            session refresh + signed-out redirect only
   ├─ src/app/(portal)/...    routes per portal; layouts resolve tenant context and gate access
   ├─ src/modules/<module>/   domain rules, schemas, services, actions, UI  (see MODULES.md)
   └─ src/server/             cross-cutting: env, db clients, auth, tenancy, authz, audit, action pipeline
   │  supabase-js as the signed-in user (RLS applies)          │ secret key (bypasses RLS), rare, audited
   ▼                                                            ▼
Supabase: Postgres (+RLS, SQL functions) · Auth · Storage · Realtime
   │  outbox events (M9)
   ▼
n8n (self-hosted later) → WhatsApp, email, CRM integrations
```

Why a monolith: one solo developer, low infra cost, one deploy. Modules can be extracted later because they
only talk through service functions, never through each other's tables.

## Request flow for a mutation

1. A Client Component calls a server action (`src/modules/<m>/actions.ts`), built with `tenantAction()`.
2. The pipeline (`src/server/http/action.ts`) validates input with Zod, resolves the **tenant context**
   (user, café, branch, permissions), checks the required permission and calls the module service.
3. The service talks to Supabase **as the user**, so Row Level Security enforces the same rules again.
4. Money-critical operations (end session, bill, payment, void) are **Postgres functions** that compute
   amounts server-side, write ledger rows and audit rows in the same transaction (from M2/M3).
5. The action returns `ActionResult<T>`: data, or a user-safe error code and message. Internals never leak.

## Tenancy model

- `tenants` = a café business (the SaaS customer). `branches` = its physical locations.
- `memberships` link a user to a tenant with a role, optionally limited to one branch (`branch_id`).
- Active café/branch are chosen per request from cookies (`mco_tenant`, `mco_branch`), **always re-validated**
  against the user's memberships (`pickActiveMembership`). A forged cookie gives nothing.
- Every tenant-owned table carries `tenant_id` (and `branch_id` where it is location-specific) and has RLS.
- Customers and advertisers are **not** tenant staff. They get their own identity tables in M7 / M12.

## Authorization

Two layers, both required:

| Layer | Where | Purpose |
|---|---|---|
| Code | `requirePermission`, `defineAction({ permission })`, layouts | Fast fail, clear errors, hide UI |
| Database | RLS policies using `private.has_permission(tenant, perm, branch)` | The real boundary; holds even if code is wrong |

Roles (`owner`, `manager`, `staff`) are bundles of permission keys (`src/server/authz/permissions.ts`,
mirrored in SQL; a unit test keeps them in sync). Tenant custom roles are supported by the schema (M1).

## Money and ledgers

- Amounts are integer **paise** (`bigint`), never floats. `src/lib/money.ts` formats them.
- Financial history is **append-only**: `private.forbid_mutation()` blocks UPDATE/DELETE/TRUNCATE.
  Corrections are reversing entries. The ledger tables arrive in M3 and reuse this guard.

## Frontend

- Next.js App Router, React 19, Server Components by default; Client Components only for interactivity.
- Tailwind CSS v4 + shadcn/ui-style components (`src/components/ui`) on Radix primitives.
- Dark design tokens in `src/app/globals.css` (charcoal, violet primary, cyan accent). Use semantic classes.
- Shell components: `AppShell`, `SidebarNav`, `PageHeader`, `ComingSoon`, `StatCard`.
- Screens not yet built are shown as disabled nav items with their milestone, never as fake buttons.

## Decisions

See `docs/adr/`. Key ones: modular monolith (0001), Supabase + RLS as the security boundary (0002),
Cache Components off for now (0003), Cloudflare Workers hosting (0004).
