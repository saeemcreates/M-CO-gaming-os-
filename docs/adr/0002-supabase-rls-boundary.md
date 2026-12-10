# 0002 Supabase with RLS as the security boundary

Status: accepted (10 Dec 2026)

Supabase gives Postgres, Auth, Storage and Realtime in one service with a free tier. Tenant isolation and
permissions are enforced in Postgres RLS through `private.has_permission()`, so a bug in application code cannot
leak another café's data. Application code repeats the checks for fast, clear errors. Money-critical logic
runs in Postgres functions inside a transaction with ledger and audit writes. Lock-in is moderate: it is plain Postgres.
