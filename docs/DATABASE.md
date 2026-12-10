# Database schema plan

Postgres on Supabase. Migrations live in `supabase/migrations/` and are the only way the schema changes.

## Conventions

- `public` schema: API-exposed tables. **RLS on every table** (a pgTAP test fails otherwise).
- `private` schema: helper functions and internals; not exposed through the Data API.
- Primary keys `uuid` (`gen_random_uuid()`); audit/ledger use `bigint identity` for ordering.
- `tenant_id` on every tenant-owned row; `branch_id` where location-specific. Composite FK
  `(tenant_id, branch_id) → branches(tenant_id, id)` pins a row's branch to its own café.
- Money: `bigint` paise, column suffix `_paise`. Time: `timestamptz`; display in branch timezone (default Asia/Kolkata).
- `created_at`, `updated_at` (trigger `private.set_updated_at`).
- Status via Postgres enums; soft retirement via status rather than DELETE for business records.
- Append-only tables use `private.forbid_mutation` / `private.forbid_truncate` triggers.
- Never edit a migration after it is merged; add a new one. Name: `YYYYMMDDHHMMSS_short_description.sql`.

## M0 tables (built)

| Table | Purpose | Key points |
|---|---|---|
| `tenants` | Café business | `slug` unique, `status` trial/active/suspended/cancelled (platform-controlled), GSTIN check |
| `branches` | Locations | `code` unique per tenant, `timezone` |
| `profiles` | 1:1 with `auth.users` | created by trigger on signup |
| `platform_admins` | M&Co super admins | service role only |
| `permissions` | Permission catalog | reference data from migrations |
| `roles` | System roles (`tenant_id` null) and tenant custom roles | `unique nulls not distinct (tenant_id, key)` |
| `role_permissions` | Role → permission keys | |
| `memberships` | User ↔ tenant (↔ branch) with role | branch null = all branches; trigger blocks foreign roles |
| `audit_log` | Sensitive action history | append-only, actor = `auth.uid()` |

Functions: `private.is_platform_admin()`, `private.is_tenant_member(t)`, `private.has_branch_access(t, b)`,
`private.has_permission(t, perm, b?)`, `private.write_audit(...)`, RPCs `public.current_user_permissions(t, b?)`,
`public.record_audit_event(...)`.

## Planned tables (by milestone)

- **M1**: `invitations` (email/phone, role, branch, token hash, expiry), tenant `settings` jsonb, custom roles UI.
- **M2**: `station_types`, `stations` (status available/in_use/reserved/maintenance), `rate_plans`
  (per-hour paise, min minutes, rounding, controller surcharge, time-of-day rules), `sessions`, `session_events`
  (start/pause/resume/extend/end, append-only). Billing computed by `end_session()` from server timestamps.
- **M3**: `bills`, `bill_items`, `payments` (cash/upi/card/wallet), `discounts` with reason and approver,
  `ledger_accounts`, `ledger_entries` (double-entry, append-only, sum per transaction = 0), `voids`.
- **M4**: `customers` (phone unique per tenant), `customer_notes`, `bookings` (exclusion constraint on
  station + time range to prevent double booking).
- **M5**: reporting views/materialised views, `daily_closings` (signed snapshot).
- **M6**: `products`, `stock_movements` (append-only), `suppliers`, `expenses`, `expense_categories`.
- **M7**: `wallets` (balance derived from ledger), `membership_plans`, `customer_memberships`, `loyalty_points`
  (ledger-style), `customer_accounts` (customer auth identities, separate from staff memberships).
- **M8**: `tournaments`, `tournament_entries`, `matches`, public slug pages.
- **M9**: `outbox_events` (transactional outbox for n8n), `message_templates`, `message_log`.
- **M10**: `plans`, `subscriptions`, `subscription_invoices`, `payment_webhooks` (idempotency keys).
- **M12**: `ad_campaigns`, `ad_placements`, `advertisers`, `tenant_branding`, `custom_domains`.

## Testing

`supabase/tests/database/*.test.sql` (pgTAP, `pnpm test:db`): RLS on everywhere, cross-tenant isolation,
role boundaries, append-only audit, suspended tenants, integrity triggers. Each new table adds isolation tests.
