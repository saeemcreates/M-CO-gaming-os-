-- LOCAL DEVELOPMENT SEED ONLY. Never run against staging or production.
-- Demo café "Pixel Arena Lounge" with two branches and one user per role.
-- Every demo user's password is: Password123!

do $$
declare
  v_tenant uuid := '11111111-1111-4111-8111-111111111111';
  v_branch_main uuid := '22222222-2222-4222-8222-222222222221';
  v_branch_two uuid := '22222222-2222-4222-8222-222222222222';
  v_users jsonb := '[
    {"id":"aaaaaaaa-0000-4000-8000-000000000001","email":"admin@mco.test","name":"Platform Admin"},
    {"id":"aaaaaaaa-0000-4000-8000-000000000002","email":"owner@pixelarena.test","name":"Ravi Owner"},
    {"id":"aaaaaaaa-0000-4000-8000-000000000003","email":"manager@pixelarena.test","name":"Meera Manager"},
    {"id":"aaaaaaaa-0000-4000-8000-000000000004","email":"staff@pixelarena.test","name":"Sam Staff"}
  ]';
  u jsonb;
begin
  for u in select * from jsonb_array_elements(v_users) loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000', (u->>'id')::uuid, 'authenticated', 'authenticated',
      u->>'email', extensions.crypt('Password123!', extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', jsonb_build_object('full_name', u->>'name'), now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (
      gen_random_uuid(), (u->>'id')::uuid, (u->>'id'),
      jsonb_build_object('sub', u->>'id', 'email', u->>'email', 'email_verified', true),
      'email', now(), now(), now()
    );
  end loop;

  insert into public.platform_admins (user_id) values ('aaaaaaaa-0000-4000-8000-000000000001');

  insert into public.tenants (id, name, slug, status) values (v_tenant, 'Pixel Arena Lounge', 'pixel-arena', 'active');
  insert into public.branches (id, tenant_id, name, code, city) values
    (v_branch_main, v_tenant, 'Vijay Nagar', 'VJN', 'Indore'),
    (v_branch_two,  v_tenant, 'Palasia',     'PLS', 'Indore');

  insert into public.memberships (tenant_id, user_id, role_id, branch_id)
  select v_tenant, 'aaaaaaaa-0000-4000-8000-000000000002', id, null from public.roles where tenant_id is null and key = 'owner';
  insert into public.memberships (tenant_id, user_id, role_id, branch_id)
  select v_tenant, 'aaaaaaaa-0000-4000-8000-000000000003', id, null from public.roles where tenant_id is null and key = 'manager';
  insert into public.memberships (tenant_id, user_id, role_id, branch_id)
  select v_tenant, 'aaaaaaaa-0000-4000-8000-000000000004', id, v_branch_main from public.roles where tenant_id is null and key = 'staff';
end;
$$;
