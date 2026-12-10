-- M0 foundation: authorization helpers, audit log, grants and Row Level Security.
--
-- Rules:
--   * Every table in public has RLS enabled. No policy = no access.
--   * anon gets nothing on tenant data. authenticated gets the minimum grants, then RLS filters rows.
--   * Writes that need business rules go through SECURITY DEFINER functions or the server (service role),
--     never through broad UPDATE grants.

-- ---------------------------------------------------------------------------
-- Authorization helpers (SECURITY DEFINER so policies don't recurse through RLS)
-- ---------------------------------------------------------------------------
create or replace function private.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.platform_admins pa where pa.user_id = (select auth.uid())
  );
$$;

-- True when the user has an active membership in an operational tenant.
create or replace function private.is_tenant_member(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    join public.tenants t on t.id = m.tenant_id
    where m.tenant_id = p_tenant_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
      and t.status in ('trial', 'active')
  );
$$;

-- True when the user may see the given branch: a tenant-wide membership or one for that branch.
create or replace function private.has_branch_access(p_tenant_id uuid, p_branch_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    join public.tenants t on t.id = m.tenant_id
    where m.tenant_id = p_tenant_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
      and t.status in ('trial', 'active')
      and (m.branch_id is null or m.branch_id = p_branch_id)
  );
$$;

-- Core permission check.
--   p_branch_id null  -> tenant-level action: only tenant-wide memberships count.
--   p_branch_id given -> tenant-wide memberships or a membership for that branch count.
create or replace function private.has_permission(
  p_tenant_id uuid,
  p_permission text,
  p_branch_id uuid default null
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    join public.tenants t on t.id = m.tenant_id
    join public.role_permissions rp on rp.role_id = m.role_id
    where m.tenant_id = p_tenant_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
      and t.status in ('trial', 'active')
      and rp.permission_key = p_permission
      and (m.branch_id is null or (p_branch_id is not null and m.branch_id = p_branch_id))
  );
$$;

-- True when the current user shares at least one active tenant with p_user_id (for staff lists).
create or replace function private.shares_tenant_with(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships mine
    join public.memberships theirs on theirs.tenant_id = mine.tenant_id
    where mine.user_id = (select auth.uid())
      and mine.status = 'active'
      and theirs.user_id = p_user_id
  );
$$;

revoke all on all functions in schema private from public, anon;
grant execute on function
  private.is_platform_admin(),
  private.is_tenant_member(uuid),
  private.has_branch_access(uuid, uuid),
  private.has_permission(uuid, text, uuid),
  private.shares_tenant_with(uuid)
to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Public RPC: the current user's effective permissions (drives UI and server guards)
-- ---------------------------------------------------------------------------
create or replace function public.current_user_permissions(
  p_tenant_id uuid,
  p_branch_id uuid default null
)
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select distinct rp.permission_key
  from public.memberships m
  join public.tenants t on t.id = m.tenant_id
  join public.role_permissions rp on rp.role_id = m.role_id
  where m.tenant_id = p_tenant_id
    and m.user_id = (select auth.uid())
    and m.status = 'active'
    and t.status in ('trial', 'active')
    and (m.branch_id is null or (p_branch_id is not null and m.branch_id = p_branch_id))
  order by 1;
$$;
revoke all on function public.current_user_permissions(uuid, uuid) from public, anon;
grant execute on function public.current_user_permissions(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Audit log (append-only)
-- ---------------------------------------------------------------------------
create table public.audit_log (
  id           bigint generated always as identity primary key,
  occurred_at  timestamptz not null default now(),
  tenant_id    uuid references public.tenants (id) on delete restrict, -- null = platform-level event
  branch_id    uuid references public.branches (id) on delete restrict,
  actor_id     uuid references auth.users (id) on delete set null,
  actor_type   text not null default 'user' check (actor_type in ('user', 'platform_admin', 'system')),
  action       text not null check (action ~ '^[a-z_]+(\.[a-z_]+)+$'),
  entity_type  text not null,
  entity_id    text,
  before       jsonb,
  after        jsonb,
  metadata     jsonb not null default '{}'::jsonb,
  request_id   text
);
create index audit_log_tenant_time_idx on public.audit_log (tenant_id, occurred_at desc);
create index audit_log_entity_idx on public.audit_log (entity_type, entity_id);
comment on table public.audit_log is 'Append-only record of sensitive actions. Never updated or deleted.';

create trigger audit_log_no_update_delete
  before update or delete on public.audit_log
  for each row execute function private.forbid_mutation();
create trigger audit_log_no_truncate
  before truncate on public.audit_log
  for each statement execute function private.forbid_truncate();

-- Internal writer used by future domain RPCs inside the same transaction as the change.
create or replace function private.write_audit(
  p_tenant_id uuid,
  p_branch_id uuid,
  p_action text,
  p_entity_type text,
  p_entity_id text,
  p_before jsonb default null,
  p_after jsonb default null,
  p_metadata jsonb default '{}'::jsonb
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id bigint;
  v_actor uuid := (select auth.uid());
begin
  insert into public.audit_log (tenant_id, branch_id, actor_id, actor_type, action, entity_type, entity_id, before, after, metadata)
  values (
    p_tenant_id, p_branch_id, v_actor,
    case
      when v_actor is null then 'system'
      when private.is_platform_admin() and not private.is_tenant_member(p_tenant_id) then 'platform_admin'
      else 'user'
    end,
    p_action, p_entity_type, p_entity_id, p_before, p_after, coalesce(p_metadata, '{}'::jsonb)
  )
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function private.write_audit(uuid, uuid, text, text, text, jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function private.write_audit(uuid, uuid, text, text, text, jsonb, jsonb, jsonb) to service_role;

-- Public RPC for server actions that are not themselves database functions.
-- The actor is always auth.uid(): a client cannot write events as someone else,
-- and can only write into tenants it belongs to.
create or replace function public.record_audit_event(
  p_tenant_id uuid,
  p_branch_id uuid,
  p_action text,
  p_entity_type text,
  p_entity_id text,
  p_before jsonb default null,
  p_after jsonb default null,
  p_metadata jsonb default '{}'::jsonb
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;
  if p_tenant_id is null and not private.is_platform_admin() then
    raise exception 'Only platform admins can record platform-level events' using errcode = '42501';
  end if;
  if p_tenant_id is not null
     and not private.is_tenant_member(p_tenant_id)
     and not private.is_platform_admin() then
    raise exception 'Not a member of this tenant' using errcode = '42501';
  end if;
  if p_branch_id is not null and not exists (
    select 1 from public.branches b where b.id = p_branch_id and b.tenant_id = p_tenant_id
  ) then
    raise exception 'Branch does not belong to tenant' using errcode = '42501';
  end if;
  return private.write_audit(p_tenant_id, p_branch_id, p_action, p_entity_type, p_entity_id, p_before, p_after, p_metadata);
end;
$$;
revoke all on function public.record_audit_event(uuid, uuid, text, text, text, jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.record_audit_event(uuid, uuid, text, text, text, jsonb, jsonb, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Grants: start from nothing, then add the minimum
-- ---------------------------------------------------------------------------
revoke all on public.tenants, public.branches, public.profiles, public.platform_admins,
  public.permissions, public.roles, public.role_permissions, public.memberships, public.audit_log
  from anon, authenticated;

grant select on public.tenants, public.branches, public.profiles, public.platform_admins,
  public.permissions, public.roles, public.role_permissions, public.memberships, public.audit_log
  to authenticated;

-- Owners edit descriptive fields only; status, slug and plan are platform-controlled.
grant update (name, legal_name, gstin) on public.tenants to authenticated;
grant insert (tenant_id, name, code, address, city, timezone, status) on public.branches to authenticated;
grant update (name, code, address, city, timezone, status) on public.branches to authenticated;
grant update (full_name, phone, avatar_path) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.tenants          enable row level security;
alter table public.branches         enable row level security;
alter table public.profiles         enable row level security;
alter table public.platform_admins  enable row level security;
alter table public.permissions      enable row level security;
alter table public.roles            enable row level security;
alter table public.role_permissions enable row level security;
alter table public.memberships      enable row level security;
alter table public.audit_log        enable row level security;

-- tenants
create policy tenants_select on public.tenants for select to authenticated
  using (private.is_tenant_member(id) or private.is_platform_admin());
create policy tenants_update on public.tenants for update to authenticated
  using (private.has_permission(id, 'tenant.settings.manage'))
  with check (private.has_permission(id, 'tenant.settings.manage'));

-- branches
create policy branches_select on public.branches for select to authenticated
  using (private.has_branch_access(tenant_id, id) or private.is_platform_admin());
create policy branches_insert on public.branches for insert to authenticated
  with check (private.has_permission(tenant_id, 'branch.manage'));
create policy branches_update on public.branches for update to authenticated
  using (private.has_permission(tenant_id, 'branch.manage'))
  with check (private.has_permission(tenant_id, 'branch.manage'));

-- profiles
create policy profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()) or private.shares_tenant_with(id) or private.is_platform_admin());
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- platform_admins: a user can only see whether they themselves are one
create policy platform_admins_select_self on public.platform_admins for select to authenticated
  using (user_id = (select auth.uid()));

-- permission catalog is readable by every signed-in user
create policy permissions_select on public.permissions for select to authenticated
  using (true);

-- roles: system templates plus roles of tenants the user belongs to
create policy roles_select on public.roles for select to authenticated
  using (tenant_id is null or private.is_tenant_member(tenant_id) or private.is_platform_admin());
create policy role_permissions_select on public.role_permissions for select to authenticated
  using (exists (select 1 from public.roles r where r.id = role_id));

-- memberships: own rows, or the tenant's rows for users with staff.read. Writes: server only (M1 RPCs).
create policy memberships_select on public.memberships for select to authenticated
  using (
    user_id = (select auth.uid())
    or private.has_permission(tenant_id, 'staff.read')
    or private.is_platform_admin()
  );

-- audit_log: readable with audit.read; inserted only through record_audit_event / write_audit
create policy audit_log_select on public.audit_log for select to authenticated
  using (
    (tenant_id is not null and private.has_permission(tenant_id, 'audit.read', branch_id))
    or private.is_platform_admin()
  );
