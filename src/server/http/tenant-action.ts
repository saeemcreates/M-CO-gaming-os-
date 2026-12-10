import "server-only";
import type { z } from "zod";
import type { PermissionKey } from "@/server/authz/permissions";
import { requireTenantContext, type TenantContext } from "@/server/tenancy/context";
import { defineAction } from "./action";

/** defineAction bound to the signed-in user's tenant context. Use this in "use server" files. */
export function tenantAction<Schema extends z.ZodType, Out>(def: {
  input: Schema;
  permission: PermissionKey | null;
  handler: (input: z.infer<Schema>, ctx: TenantContext) => Promise<Out>;
}) {
  return defineAction({ ...def, resolveContext: requireTenantContext });
}
