import "server-only";
import type { PermissionKey } from "./permissions";
import { can } from "./policy";
import { ForbiddenError } from "@/server/errors";
import type { TenantContext } from "@/server/tenancy/context";

/**
 * Throws ForbiddenError unless the context grants the permission.
 * The database enforces the same rule through RLS / has_permission(); this is the fast, readable layer.
 */
export function requirePermission(ctx: TenantContext, permission: PermissionKey): void {
  if (!can(ctx, permission)) {
    throw new ForbiddenError();
  }
}
