# Modules

Each business module lives in `src/modules/<key>/` and is listed in `registry.ts`.

```
src/modules/<key>/
  domain/     Pure business rules (no I/O, no Next.js, no Supabase). Unit-tested.
  schemas/    Zod input schemas shared by forms and server actions.
  services/   Server-only use cases: permission check, DB calls as the user, audit.
  actions.ts  "use server" entry points built with tenantAction(). Thin: call a service.
  ui/         React components specific to this module.
```

Rules:
1. UI never imports `services/` directly from a Client Component and never queries Supabase for writes.
2. Modules talk to each other through exported service functions, not each other's tables.
3. Money logic and financial writes live in Postgres functions or `domain/`, never in components.
4. A module is `live` in the registry only after its backend and permission tests pass.
