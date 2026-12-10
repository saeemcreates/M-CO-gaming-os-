-- Café A users can never see or change café B data. Relies on supabase/seed.sql (Pixel Arena = café A).
begin;
select plan(12);

-- Fixtures: café B with its own owner.
insert into auth.users (id, email, aud, role) values
  ('bbbbbbbb-0000-4000-8000-000000000001', 'owner@cafeb.test', 'authenticated', 'authenticated');
insert into public.tenants (id, name, slug, status) values
  ('33333333-3333-4333-8333-333333333333', 'Cafe B', 'cafe-b', 'active');
insert into public.branches (id, tenant_id, name, code) values
  ('44444444-4444-4444-8444-444444444444', '33333333-3333-4333-8333-333333333333', 'B Main', 'BMAIN');
insert into public.memberships (tenant_id, user_id, role_id)
select '33333333-3333-4333-8333-333333333333', 'bbbbbbbb-0000-4000-8000-000000000001', id
from public.roles where tenant_id is null and key = 'owner';
select private.write_audit('33333333-3333-4333-8333-333333333333', null, 'test.event', 'tenant', 'x');

-- Act as café A's owner.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-4000-8000-000000000002","role":"authenticated"}', true);

select is((select count(*)::int from public.tenants), 1, 'owner A sees exactly one tenant');
select is((select count(*)::int from public.tenants where slug = 'cafe-b'), 0, 'owner A cannot see café B');
select is((select count(*)::int from public.branches where tenant_id = '33333333-3333-4333-8333-333333333333'), 0, 'owner A cannot see café B branches');
select is((select count(*)::int from public.memberships where tenant_id = '33333333-3333-4333-8333-333333333333'), 0, 'owner A cannot see café B memberships');
select is((select count(*)::int from public.audit_log where tenant_id = '33333333-3333-4333-8333-333333333333'), 0, 'owner A cannot see café B audit log');
select is((select count(*)::int from public.profiles where id = 'bbbbbbbb-0000-4000-8000-000000000001'), 0, 'owner A cannot see café B owner profile');

-- Writes into café B are rejected or affect nothing.
update public.tenants set name = 'Hacked' where id = '33333333-3333-4333-8333-333333333333';
select throws_ok(
  $$ insert into public.branches (tenant_id, name, code) values ('33333333-3333-4333-8333-333333333333', 'Evil', 'EVIL') $$,
  '42501', null, 'owner A cannot create a branch in café B'
);
select throws_ok(
  $$ select public.record_audit_event('33333333-3333-4333-8333-333333333333', null, 'test.forged', 'tenant', 'x') $$,
  '42501', null, 'owner A cannot write audit events into café B'
);
select is(
  (select count(*)::int from public.current_user_permissions('33333333-3333-4333-8333-333333333333')),
  0, 'owner A has no permissions in café B'
);

-- Cross-tenant branch reference in audit is rejected.
select throws_ok(
  $$ select public.record_audit_event('11111111-1111-4111-8111-111111111111', '44444444-4444-4444-8444-444444444444', 'test.forged', 'tenant', 'x') $$,
  '42501', null, 'audit event cannot reference another café''s branch'
);

reset role;
select is((select name from public.tenants where id = '33333333-3333-4333-8333-333333333333'), 'Cafe B', 'café B name unchanged after owner A update attempt');

-- Anonymous visitors see nothing.
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select throws_ok($$ select count(*) from public.tenants $$, '42501', null, 'anon has no access to tenants');

select * from finish();
rollback;
