-- Structural guarantees: memberships can't borrow another café's custom role; platform admin visibility.
begin;
select plan(4);

insert into public.tenants (id, name, slug) values ('55555555-5555-4555-8555-555555555555', 'Cafe C', 'cafe-c');
insert into public.roles (id, tenant_id, key, name) values
  ('66666666-6666-4666-8666-666666666666', '55555555-5555-4555-8555-555555555555', 'cashier', 'Cashier');

select throws_ok(
  $$ insert into public.memberships (tenant_id, user_id, role_id) values
     ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-0000-4000-8000-000000000004', '66666666-6666-4666-8666-666666666666') $$,
  '23514', null, 'a membership cannot use a role from another café'
);

select throws_ok(
  $$ insert into public.memberships (tenant_id, user_id, role_id, branch_id)
     select '11111111-1111-4111-8111-111111111111', 'aaaaaaaa-0000-4000-8000-000000000001', id, '44444444-0000-4000-8000-000000000000'
     from public.roles where key = 'staff' and tenant_id is null $$,
  '23503', null, 'a membership cannot point at a branch outside its café'
);

-- Platform admin sees all cafés but has no café permissions by default.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-4000-8000-000000000001","role":"authenticated"}', true);
select ok((select count(*) from public.tenants) >= 2, 'platform admin can list all cafés');
select ok(not private.has_permission('11111111-1111-4111-8111-111111111111', 'billing.void'),
  'platform admin has no operational permissions inside a café');

select * from finish();
rollback;
