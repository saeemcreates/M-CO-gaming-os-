# M&Co Gaming Café OS

Multi-tenant SaaS for gaming cafés: stations, sessions, billing, bookings, customers, POS, tournaments,
automation and more. Built by M&Co Studios.

**Status:** M0 engineering foundation. See [docs/ROADMAP.md](docs/ROADMAP.md).

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui on Radix · Supabase
(Postgres, Auth, Storage, RLS) · Vitest · pgTAP · Playwright · Cloudflare Workers via OpenNext.

## Quick start

```bash
pnpm install
pnpm db:start                 # local Supabase in Docker
cp .env.example .env.local    # paste the publishable + secret keys printed above
pnpm db:reset                 # migrations + demo seed
pnpm dev                      # http://localhost:3000
```

Demo users (local only, password `Password123!`): `owner@pixelarena.test`, `manager@pixelarena.test`,
`staff@pixelarena.test`, `admin@mco.test`.

## Commands

| Command | What it does |
|---|---|
| `pnpm check` | typecheck + lint + unit tests |
| `pnpm test:db` | database RLS/permission tests (pgTAP, needs `db:start`) |
| `pnpm test:e2e` | browser smoke tests (needs `db:start` and `pnpm build`) |
| `pnpm db:new <name>` / `db:reset` / `db:types` | migrations workflow |
| `pnpm preview` / `pnpm deploy` | Cloudflare Workers build, local preview / deploy |

## Docs

[Architecture](docs/ARCHITECTURE.md) · [Modules](docs/MODULES.md) · [Database](docs/DATABASE.md) ·
[API](docs/API.md) · [Security](docs/SECURITY.md) · [Environments](docs/ENVIRONMENTS.md) ·
[Roadmap](docs/ROADMAP.md) · [Decisions](docs/adr/)
