-- M0 foundation: schemas, extensions and generic helper functions.
--
-- Conventions (see docs/DATABASE.md):
--   * public schema  = tables exposed through the Supabase Data API, always with RLS on.
--   * private schema = helper functions and internals, never exposed through the API.
--   * Money is stored as bigint paise. Time is timestamptz (UTC), displayed in the branch timezone.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

create extension if not exists pgcrypto with schema extensions;
create extension if not exists citext with schema extensions;

-- Keeps updated_at current on every UPDATE.
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Generic guard for append-only tables (audit log, financial ledgers).
-- Attach as BEFORE UPDATE OR DELETE trigger; corrections must be new rows (reversals).
create or replace function private.forbid_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'Table %.% is append-only: % is not allowed', tg_table_schema, tg_table_name, tg_op
    using errcode = 'P0001', hint = 'Insert a reversing entry instead of changing history.';
end;
$$;

-- Guards TRUNCATE as well (statement-level).
create or replace function private.forbid_truncate()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'Table %.% is append-only: TRUNCATE is not allowed', tg_table_schema, tg_table_name
    using errcode = 'P0001';
end;
$$;
