import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createUserClient } from "@/server/db/server-client";
import { getSessionUser, isPlatformAdmin } from "@/server/auth/session";
import { isPermissionKey, type PermissionKey } from "@/server/authz/permissions";
import type { PermissionSet } from "@/server/authz/policy";
import { UnauthenticatedError, ForbiddenError } from "@/server/errors";
import { pickActiveMembership, type MembershipSummary } from "./select-membership";

export const ACTIVE_TENANT_COOKIE = "mco_tenant";
export const ACTIVE_BRANCH_COOKIE = "mco_branch";

export interface TenantContext extends PermissionSet {
  userId: string;
  tenant: { id: string; name: string; slug: string };
  /** The branch the user is working in. Null = tenant-wide view (owners/managers only). */
  branch: { id: string; name: string; code: string } | null;
  roleKey: string;
  memberships: MembershipSummary[];
}

/** All active memberships of the signed-in user (RLS returns only their own rows). */
export const listMyMemberships = cache(async (): Promise<MembershipSummary[]> => {
  const user = await getSessionUser();
  if (!user) return [];
  const supabase = await createUserClient();
  const { data, error } = await supabase
    .from("memberships")
    .select(
      "id, tenant_id, branch_id, status, tenants!inner(id, name, slug, status), roles!inner(key, name), branches(id, name, code)",
    )
    .eq("user_id", user.id)
    .eq("status", "active");
  if (error) throw new Error(`Failed to load memberships: ${error.message}`);

  return (data ?? [])
    .filter((m) => m.tenants.status === "trial" || m.tenants.status === "active")
    .map((m) => ({
      membershipId: m.id,
      tenant: { id: m.tenants.id, name: m.tenants.name, slug: m.tenants.slug },
      branch: m.branches ? { id: m.branches.id, name: m.branches.name, code: m.branches.code } : null,
      roleKey: m.roles.key,
      roleName: m.roles.name,
    }));
});

/**
 * Resolves who is acting, in which café and branch, with which permissions.
 * Every tenant-scoped server action and page goes through this.
 */
export const getTenantContext = cache(async (): Promise<TenantContext | null> => {
  const user = await getSessionUser();
  if (!user) return null;
  const memberships = await listMyMemberships();
  if (memberships.length === 0) return null;

  const cookieStore = await cookies();
  const active = pickActiveMembership(memberships, {
    tenantId: cookieStore.get(ACTIVE_TENANT_COOKIE)?.value,
    branchId: cookieStore.get(ACTIVE_BRANCH_COOKIE)?.value,
  });

  const supabase = await createUserClient();
  const { data: perms, error } = await supabase.rpc("current_user_permissions", {
    p_tenant_id: active.tenant.id,
    p_branch_id: active.branch?.id,
  });
  if (error) throw new Error(`Failed to load permissions: ${error.message}`);

  const permissions = new Set<PermissionKey>((perms ?? []).filter((p): p is PermissionKey => isPermissionKey(p)));

  return {
    userId: user.id,
    tenant: active.tenant,
    branch: active.branch,
    roleKey: active.roleKey,
    memberships,
    isPlatformAdmin: await isPlatformAdmin(),
    permissions,
  };
});

/** Like getTenantContext but throws when signed out or not a member of any café. */
export async function requireTenantContext(): Promise<TenantContext> {
  const user = await getSessionUser();
  if (!user) throw new UnauthenticatedError();
  const ctx = await getTenantContext();
  if (!ctx) throw new ForbiddenError("Your account is not linked to any café yet.");
  return ctx;
}
