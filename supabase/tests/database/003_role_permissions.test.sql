-- Owner / manager / staff boundaries inside one café (seed: Pixel Arena).
-- staff@pixelarena.test is limited to branch VJN.
begin;
select plan(16);

-- Staff -------------------------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-4000-8000-000000000004","role":"authenticated"}', true);

select is((select count(*)::int from public.branches), 1, 'branch-scoped staff sees only their branch');
select is((select code from public.branches), 'VJN', 'staff sees branch VJN');
select ok(not private.has_permission('11111111-1111-4111-8111-111111111111', 'session.operate'),
  'staff has no tenant-wide session.operate');
select ok(private.has_permission('11111111-1111-4111-8111-111111111111', 'session.operate', '22222222-2222-4222-8222-222222222221'),
  'staff can operate sessions in their branch');
select ok(not private.has_permission('11111111-1111-4111-8111-111111111111', 'session.operate', '22222222-2222-4222-8222-222222222222'),
  'staff cannot operate sessions in another branch');
select ok(not private.has_permission('11111111-1111-4111-8111-111111111111', 'billing.void', '22222222-2222-4222-8222-222222222221'),
  'staff cannot void bills');
select is((select count(*)::int from public.audit_log), 0, 'staff cannot read the audit log');
select is((select count(*)::int from public.memberships), 1, 'staff sees only their own membership');
update public.tenants set name = 'Staff Rename';
select throws_ok(
  $$ insert into public.branches (tenant_id, name, code) values ('11111111-1111-4111-8111-111111111111', 'Nope', 'NOPE') $$,
  '42501', null, 'staff cannot create branches'
);

-- Manager -----------------------------------------------------------------
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-4000-8000-000000000003","role":"authenticated"}', true);
select ok(private.has_permission('11111111-1111-4111-8111-111111111111', 'billing.void'), 'manager can void bills');
select ok(not private.has_permission('11111111-1111-4111-8111-111111111111', 'staff.manage'), 'manager cannot manage staff');
select is((select count(*)::int from public.memberships), 3, 'manager (staff.read) sees all café memberships');

-- Owner -------------------------------------------------------------------
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-4000-8000-000000000002","role":"authenticated"}', true);
update public.tenants set name = 'Pixel Arena Lounge Indore' where id = '11111111-1111-4111-8111-111111111111';
select is((select name from public.tenants), 'Pixel Arena Lounge Indore', 'owner can rename the café');
select throws_ok(
  $$ update public.tenants set status = 'active' where id = '11111111-1111-4111-8111-111111111111' $$,
  '42501', null, 'owner cannot change platform-controlled tenant status'
);
select throws_ok(
  $$ insert into public.memberships (tenant_id, user_id, role_id) select '11111111-1111-4111-8111-111111111111', 'aaaaaaaa-0000-4000-8000-000000000001', id from public.roles where key = 'owner' and tenant_id is null $$,
  '42501', null, 'memberships cannot be written directly from the client'
);

reset role;
select is((select name from public.tenants where id = '11111111-1111-4111-8111-111111111111'), 'Pixel Arena Lounge Indore',
  'staff rename attempt had no effect (only the owner rename applied)');

select * from finish();
rollback;
