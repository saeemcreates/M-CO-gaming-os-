import type { PermissionKey } from "./permissions";

/**
 * Pure authorization decisions, unit-testable without a database.
 * The database (RLS + has_permission) is the final authority; these checks exist so the server
 * fails fast with a clear message and the UI can hide what the user cannot do.
 */
export interface PermissionSet {
  readonly isPlatformAdmin: boolean;
  readonly permissions: ReadonlySet<PermissionKey>;
}

export function can(set: PermissionSet, permission: PermissionKey): boolean {
  return set.permissions.has(permission);
}

export function canAll(set: PermissionSet, permissions: readonly PermissionKey[]): boolean {
  return permissions.every((p) => set.permissions.has(p));
}

export function canAny(set: PermissionSet, permissions: readonly PermissionKey[]): boolean {
  return permissions.some((p) => set.permissions.has(p));
}
