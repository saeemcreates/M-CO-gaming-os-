-- Every table in the public schema must have Row Level Security enabled.
begin;
select plan(2);

select is(
  (select count(*)::int from pg_tables where schemaname = 'public' and not rowsecurity),
  0,
  'all public tables have RLS enabled'
);

select is(
  (select array_agg(tablename::text order by tablename) from pg_tables where schemaname = 'public' and not rowsecurity),
  null,
  'no public table without RLS (lists offenders on failure)'
);

select * from finish();
rollback;
