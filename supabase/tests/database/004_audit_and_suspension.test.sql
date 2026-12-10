-- Audit log is append-only and attributes events to the real caller; suspended cafés lose access.
begin;
select plan(8);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-4000-8000-000000000004","role":"authenticated"}', true);

select lives_ok(
  $$ select public.record_audit_event('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222221', 'test.staff_event', 'station', 's1') $$,
  'staff can record an audit event in their café'
);

reset role;
select is(
  (select actor_id::text from public.audit_log where action = 'test.staff_event'),
  'aaaaaaaa-0000-4000-8000-000000000004',
  'audit actor is the authenticated caller'
);

select throws_ok($$ update public.audit_log set action = 'test.tampered' $$, 'P0001', null, 'audit log rows cannot be updated (even by postgres)');
select throws_ok($$ delete from public.audit_log $$, 'P0001', null, 'audit log rows cannot be deleted');
select throws_ok($$ truncate public.audit_log $$, 'P0001', null, 'audit log cannot be truncated');

-- Owner can read the event.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-4000-8000-000000000002","role":"authenticated"}', true);
select is((select count(*)::int from public.audit_log where action = 'test.staff_event'), 1, 'owner can read the café audit log');

-- Suspend the café: members lose access.
reset role;
update public.tenants set status = 'suspended' where id = '11111111-1111-4111-8111-111111111111';
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-4000-8000-000000000002","role":"authenticated"}', true);
select is((select count(*)::int from public.tenants), 0, 'suspended café is hidden from its owner');
select is((select count(*)::int from public.current_user_permissions('11111111-1111-4111-8111-111111111111')), 0,
  'suspended café grants no permissions');

select * from finish();
rollback;
