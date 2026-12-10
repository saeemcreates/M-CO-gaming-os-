# 0001 Modular monolith

Status: accepted (10 Dec 2026)

One Next.js app and one Postgres database, split into modules under `src/modules/` with a registry.
Chosen over microservices because the team is one developer, infrastructure must stay near-free, and the
domain is still being discovered. Boundaries are enforced by convention and tests: modules call each other's
service functions, not each other's tables. A module can be extracted later if load or team size requires it.
