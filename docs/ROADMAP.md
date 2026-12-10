# Milestones

Each milestone ends with: migrations + RLS tests, services + unit tests, UI, e2e smoke, docs updated.

| # | Goal | Done when |
|---|---|---|
| **M0** ✅ | Engineering foundation: stack, design system, tenancy/RBAC schema, RLS, audit, auth, portals, CI | This PR |
| M1 | Café setup: platform admin creates cafés, owner invites staff, branch CRUD, roles, audit viewer, settings | Owner can onboard a café end to end; isolation tests for invitations |
| M2 | Stations, rate plans, sessions engine, live floor with realtime | Staff run start/pause/end; billing engine unit-tested for rounding, minimums, pauses, overnight |
| M3 | Bills, products on bill, discounts with limits, split payments, voids, double-entry ledger | Ledger always balances; staff cannot exceed limits (DB tests) |
| M4 | Customers and bookings | No double bookings (DB constraint); customer history |
| M5 | Daily closing and reports, WhatsApp share text, PWA install | Owner trusts the closing report → **pilot café goes live** |
| M6 | POS, inventory, expenses | |
| M7 | Wallet, memberships, loyalty, customer portal | |
| M8 | Tournaments | |
| M9 | n8n automation + WhatsApp | |
| M10 | SaaS subscriptions (Razorpay) | |
| M11 | AI business assistant | |
| M12 | Advertising marketplace, white-label | |

Gate: after M5, run the pilot before investing heavily in M6+.
