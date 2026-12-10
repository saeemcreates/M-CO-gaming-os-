import type { PermissionKey } from "@/server/authz/permissions";

/** Pure routing decision: which portal a user lands on after sign-in. */
export function homePathFor(input: {
  isPlatformAdmin: boolean;
  hasMembership: boolean;
  permissions: ReadonlySet<PermissionKey>;
}): string {
  if (input.hasMembership && input.permissions.has("report.read")) return "/dashboard";
  if (input.hasMembership) return "/ops";
  if (input.isPlatformAdmin) return "/platform";
  return "/no-access";
}

/**
 * Only allow same-site relative redirects after login (prevents open-redirect attacks).
 * Returns null for anything that is not a plain absolute path on this site.
 */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next) return null;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  if (/[\u0000-\u001f]/.test(next)) return null;
  return next;
}
