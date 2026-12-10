import { ALL_PERMISSIONS, type PermissionKey } from "./permissions";

/**
 * System role templates. Mirrors the role_permissions seeded in the database migration.
 * Customers and advertisers are NOT tenant staff roles: they get their own identities in later milestones.
 */
export type SystemRoleKey = "owner" | "manager" | "staff";

const MANAGER_EXCLUDED: PermissionKey[] = [
  "tenant.settings.manage",
  "staff.manage",
  "subscription.manage",
  "branch.manage",
];

const STAFF_PERMISSIONS: PermissionKey[] = [
  "branch.read",
  "station.read",
  "session.operate",
  "billing.read",
  "billing.collect",
  "billing.discount",
  "booking.read",
  "booking.manage",
  "customer.read",
  "customer.manage",
  "pos.sell",
];

export const SYSTEM_ROLES: Record<SystemRoleKey, { name: string; permissions: readonly PermissionKey[] }> = {
  owner: { name: "Owner", permissions: ALL_PERMISSIONS },
  manager: { name: "Manager", permissions: ALL_PERMISSIONS.filter((p) => !MANAGER_EXCLUDED.includes(p)) },
  staff: { name: "Staff", permissions: STAFF_PERMISSIONS },
};
