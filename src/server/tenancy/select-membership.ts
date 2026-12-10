/** Pure selection of the active café/branch from a user's memberships. No I/O, unit-tested. */
export interface MembershipSummary {
  membershipId: string;
  tenant: { id: string; name: string; slug: string };
  branch: { id: string; name: string; code: string } | null;
  roleKey: string;
  roleName: string;
}

export function pickActiveMembership(
  memberships: readonly MembershipSummary[],
  preferred: { tenantId?: string; branchId?: string },
): MembershipSummary {
  if (memberships.length === 0) throw new Error("pickActiveMembership requires at least one membership");

  const inTenant = memberships.filter((m) => m.tenant.id === preferred.tenantId);
  const candidates =
    inTenant.length > 0 ? inTenant : memberships.filter((m) => m.tenant.id === memberships[0].tenant.id);

  if (preferred.branchId) {
    const branchScoped = candidates.find((m) => m.branch?.id === preferred.branchId);
    if (branchScoped) return branchScoped;
  }
  // Prefer a tenant-wide membership (branch null) over a branch-limited one.
  return candidates.find((m) => m.branch === null) ?? candidates[0];
}
