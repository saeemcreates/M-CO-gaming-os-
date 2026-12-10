# Environments and conventions

| Env | App | Database | Who uses it | Data |
|---|---|---|---|---|
| development | `pnpm dev` on localhost:3000 | Supabase local (Docker, `pnpm db:start`) | developer | `supabase/seed.sql` demo café |
| test (CI) | GitHub Actions | Supabase local in the runner | CI | seed only |
| staging | Cloudflare Worker `mco-gaming-cafe-os-staging` | Supabase project `mco-staging` (free) | M&Co, demos | fake data only |
| production | Cloudflare Worker `mco-gaming-cafe-os` | Supabase project `mco-prod` (Pro before first paying café, Mumbai region) | cafés | real data |

## Environment variables

Defined and validated in `src/server/env.ts` (server) and `src/lib/public-env.ts` (browser). Template: `.env.example`.

| Name | Where | Secret |
|---|---|---|
| `APP_ENV` | server | no |
| `NEXT_PUBLIC_APP_URL` | both | no |
| `NEXT_PUBLIC_SUPABASE_URL` | both | no |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | both | no (RLS protects data) |
| `SUPABASE_SECRET_KEY` | server only | **yes**: `wrangler secret put SUPABASE_SECRET_KEY` |

`.env.local` is git-ignored. Never commit real keys. The seed file must never run outside local/CI.

## Local setup

```bash
pnpm install
pnpm db:start            # Docker required; prints local keys
cp .env.example .env.local   # paste the local publishable + secret keys
pnpm db:reset            # migrations + seed
pnpm dev
```

Demo logins (local only, password `Password123!`): `owner@pixelarena.test`, `manager@pixelarena.test`,
`staff@pixelarena.test` (Vijay Nagar branch only), `admin@mco.test` (platform admin).

## Database changes

1. `pnpm db:new <name>` → write SQL → `pnpm db:reset` → `pnpm db:types` → `pnpm test:db`.
2. Merge to `main` → apply to staging with `supabase db push --linked` (staging project linked) → verify.
3. Apply to production the same way, after a backup. Migrations are forward-only.

## Deploy (Cloudflare Workers via OpenNext)

```bash
pnpm preview                       # build for Workers and run locally in workerd
pnpm deploy                        # production
pnpm exec opennextjs-cloudflare deploy -- --env staging   # staging
```

Free Workers plan limits (100k requests/day, CPU time per request) are enough for the pilot. The paid
Workers plan is USD 5/month if needed. Set `NEXT_PUBLIC_*` values at build time and secrets with `wrangler secret put`.

## Branching and releases

- `main` is always deployable. Work on feature branches, PR into `main`, CI must pass.
- One milestone = one or more PRs; a module is marked `live` only when its backend and permission tests pass.
