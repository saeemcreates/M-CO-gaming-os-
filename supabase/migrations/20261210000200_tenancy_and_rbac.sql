-- M0 foundation: tenants, branches, user profiles, platform admins, roles, permissions, memberships.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.tenant_status as enum ('trial', 'active', 'suspended', 'cancelled');
create type public.branch_status as enum ('active', 'inactive');
create type public.membership_status as enum ('invited', 'active', 'suspended');

-- ---------------------------------------------------------------------------
-- Tenants (one per café business) and branches (physical locations)
-- ---------------------------------------------------------------------------
create table public.tenants (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (length(trim(name)) between 2 and 120),
  slug        extensions.citext not null unique check (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])$'),
  status      public.tenant_status not null default 'trial',
  legal_name  text,
  gstin       text check (gstin is null or gstin ~ '^[0-9]{2}[A-Z0-9]{13}$'),
  currency    char(3) not null default 'INR',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
comment on table public.tenants is 'A café business (SaaS customer). Root of tenant isolation.';

create table public.branches (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references public.tenants (id) on delete restrict,
  name        text not null check (length(trim(name)) between 2 and 120),
  code        text not null check (code ~ '^[A-Z0-9-]{2,16}$'),
  address     text,
  city        text,
  timezone    text not null default 'Asia/Kolkata',
  status      public.branch_status not null default 'active',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (tenant_id, code),
  unique (tenant_id, id) -- allows composite FKs that pin a row to its tenant
);
create index branches_tenant_idx on public.branches (tenant_id);
comment on table public.branches is 'A physical café location belonging to a tenant.';

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users) and platform admins
-- ---------------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  phone       text,
  avatar_path text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
comment on table public.profiles is 'Public profile for every auth user. Created by trigger on auth.users.';

create table public.platform_admins (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now()
);
comment on table public.platform_admins is 'M&Co platform super admins. Managed with the service role only.';

create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.phone)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_auth_user();

-- ---------------------------------------------------------------------------
-- Permission catalog, roles and role permissions
-- The catalog mirrors src/server/authz/permissions.ts (a unit test keeps them in sync).
-- ---------------------------------------------------------------------------
create table public.permissions (
  key          text primary key check (key ~ '^[a-z_]+(\.[a-z_]+)+$'),
  module       text not null,
  description  text not null
);
comment on table public.permissions is 'Global catalog of permission keys. Reference data, managed by migrations.';

create table public.roles (
  id           uuid primary key default gen_random_uuid(),
  tenant_id    uuid references public.tenants (id) on delete cascade, -- null = system role template
  key          text not null check (key ~ '^[a-z_]{2,32}$'),
  name         text not null,
  description  text,
  is_system    boolean not null default false,
  created_at   timestamptz not null default now(),
  unique nulls not distinct (tenant_id, key),
  check (is_system = (tenant_id is null))
);
comment on table public.roles is 'System roles (tenant_id null) and, later, tenant custom roles.';

create table public.role_permissions (
  role_id         uuid not null references public.roles (id) on delete cascade,
  permission_key  text not null references public.permissions (key) on delete cascade,
  primary key (role_id, permission_key)
);

-- ---------------------------------------------------------------------------
-- Memberships: a user's role in a tenant, optionally limited to one branch
-- branch_id null = access to every branch of the tenant.
-- ---------------------------------------------------------------------------
create table public.memberships (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references public.tenants (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  role_id     uuid not null references public.roles (id) on delete restrict,
  branch_id   uuid,
  status      public.membership_status not null default 'active',
  invited_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  foreign key (tenant_id, branch_id) references public.branches (tenant_id, id) on delete cascade,
  unique nulls not distinct (tenant_id, user_id, branch_id)
);
create index memberships_user_idx on public.memberships (user_id) where status = 'active';
create index memberships_tenant_idx on public.memberships (tenant_id);

-- A membership may only use a system role or a role of the same tenant.
create or replace function private.check_membership_role()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  role_tenant uuid;
begin
  select r.tenant_id into role_tenant from public.roles r where r.id = new.role_id;
  if role_tenant is not null and role_tenant <> new.tenant_id then
    raise exception 'Role % does not belong to tenant %', new.role_id, new.tenant_id
      using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger memberships_check_role
  before insert or update of role_id, tenant_id on public.memberships
  for each row execute function private.check_membership_role();

-- updated_at triggers
create trigger tenants_updated_at before update on public.tenants
  for each row execute function private.set_updated_at();
create trigger branches_updated_at before update on public.branches
  for each row execute function private.set_updated_at();
create trigger profiles_updated_at before update on public.profiles
  for each row execute function private.set_updated_at();
create trigger memberships_updated_at before update on public.memberships
  for each row execute function private.set_updated_at();
