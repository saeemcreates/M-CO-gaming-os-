import "server-only";
import { createUserClient } from "@/server/db/server-client";
import { requirePermission } from "@/server/authz/guard";
import type { TenantContext } from "@/server/tenancy/context";

export interface BranchListItem {
  id: string;
  name: string;
  code: string;
  city: string | null;
  status: "active" | "inactive";
}

/**
 * Reference service showing the layering every module follows:
 * permission check in code + query as the user (RLS applies) + tenant filter + typed result.
 */
export async function listBranches(ctx: TenantContext): Promise<BranchListItem[]> {
  requirePermission(ctx, "branch.read");
  const supabase = await createUserClient();
  const { data, error } = await supabase
    .from("branches")
    .select("id, name, code, city, status")
    .eq("tenant_id", ctx.tenant.id)
    .order("name");
  if (error) throw new Error(`listBranches failed: ${error.message}`);
  return data;
}
