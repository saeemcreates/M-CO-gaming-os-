# Security plan

## Threats we design against

| Threat | Control |
|---|---|
| Café A reads or changes café B data | RLS on every table keyed by `tenant_id`; tested in `002_tenant_isolation.test.sql` |
| Staff exceed their role (void bills, see revenue, other branch) | Permission keys + branch-scoped memberships, checked in code **and** RLS; tested in `003_role_permissions.test.sql` |
| Staff fraud (pocket cash, fake discounts) | Server-side billing, discount limits, append-only audit log and ledgers |
| Forged client input / tampered prices | Zod validation; amounts computed in Postgres functions, never trusted from the browser |
| Secret key leak | Secret key only in `src/server/**` with `import "server-only"`; never `NEXT_PUBLIC_`; Cloudflare secret in prod |
| Session theft / CSRF | Supabase httpOnly cookies; Server Actions have built-in origin checks; sign-out is POST-only |
| Open redirect after login | `safeNextPath()` allows only same-site relative paths (unit + e2e tested) |
| Account enumeration | Login returns one generic error for unknown email and wrong password |
| Clickjacking, MIME sniffing | `X-Frame-Options: DENY`, `nosniff`, HSTS, Referrer-Policy, Permissions-Policy (`next.config.ts`) |
| Audit tampering | `audit_log` UPDATE/DELETE/TRUNCATE blocked by trigger, even for the table owner; actor = `auth.uid()` |
| Suspended/unpaid café keeps using the app | Tenant status checked inside every permission helper |

## Rules for every change

1. New table → `enable row level security`, minimal grants, policies using `private.has_permission`, and a pgTAP isolation test.
2. New mutation → Zod schema, `tenantAction` with a permission, audit event if it touches money, roles or history.
3. `createAdminClient()` (bypasses RLS) only for platform/provisioning/webhooks, with its own authorization and an audit event.
4. Security-definer SQL functions: `set search_path = ''`, fully-qualified names, explicit `revoke ... from public`.
5. Never log secrets, tokens, full phone numbers or payment references.
6. Dependencies: `pnpm audit` before releases; keep Next.js on the latest patch (a security release is due Dec 2026).

## Data protection (India)

- Personal data: staff and customer names, phone numbers, visit history. Collect only what the café needs.
- DPDP Act 2023: purpose-limited consent for marketing messages (WhatsApp opt-in in M9), deletion on request.
- Choose a Supabase region close to India (Mumbai, `ap-south-1`) for latency and data locality.
- Backups: Supabase Pro daily backups before the first paying café (free tier has none).

## Known gaps (to close in later milestones)

- No rate limiting on login yet beyond Supabase Auth's built-in limits (add Cloudflare rate-limit rule at launch).
- No MFA for owners/platform admins yet (Supabase supports TOTP; enable in M1/M10).
- No error monitoring yet (Sentry free tier planned before the pilot).
- Content-Security-Policy header not set yet (needs nonce support; planned before production).
