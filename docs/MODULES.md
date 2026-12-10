# Module registry

The machine-readable registry is `src/modules/registry.ts` (tested for unique keys, valid dependencies,
no cycles and permission ownership). This table is the human view; update both together.

| Milestone | Module | Key | Status | Depends on |
|---|---|---|---|---|
| M0 | Cafés and branches | `tenancy` | foundation | – |
| M0 | Audit log | `audit` | foundation | tenancy |
| M1 | Platform administration | `platform` | foundation | – |
| M1 | Staff, roles and permissions | `staff` | foundation | tenancy |
| M2 | Stations and rate plans | `stations` | planned | tenancy |
| M2 | Gaming sessions | `sessions` | planned | stations |
| M3 | Financial ledger | `ledger` | foundation | tenancy, audit |
| M3 | Bills and payments | `billing` | planned | sessions, ledger |
| M4 | Customers (CRM) | `crm` | planned | tenancy |
| M4 | Bookings | `bookings` | planned | stations, crm |
| M5 | Reports and daily closing | `reports` | planned | billing, sessions |
| M6 | POS · Inventory · Expenses | `pos`, `inventory`, `expenses` | planned | billing, ledger |
| M7 | Wallet · Memberships/loyalty · Customer portal | `wallet`, `loyalty`, `customer_portal` | planned | crm, ledger, bookings |
| M8 | Tournaments | `tournaments` | planned | crm, billing |
| M9 | WhatsApp and workflow automation (n8n) | `automation` | planned | crm, bookings |
| M10 | SaaS subscriptions | `subscription` | planned | platform |
| M11 | AI business assistant | `ai_assistant` | planned | reports |
| M12 | Advertising marketplace · White-label | `advertising`, `white_label` | planned | platform, tenancy, subscription |

**M0–M5 is the sellable core**: a café can run its counter, bill correctly and trust its closing report.

## Status meanings

- `planned`: designed only. `foundation`: schema or infrastructure exists, no user feature.
- `building`: current milestone. `live`: shipped **and** its backend and permission tests pass.

## Module folder layout and rules

See `src/modules/README.md`. In short: `domain/` pure rules, `schemas/` Zod, `services/` server-only use cases,
`actions.ts` thin server actions, `ui/` components. Modules call each other's services, never each other's tables.
