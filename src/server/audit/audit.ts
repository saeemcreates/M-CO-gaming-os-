import "server-only";
import type { Json } from "@/server/db/database.types";
import type { UserClient } from "@/server/db/server-client";

export interface AuditEvent {
  tenantId: string | null;
  branchId?: string | null;
  /** dot.separated verb, e.g. "branch.created", "bill.voided" */
  action: string;
  entityType: string;
  entityId?: string | null;
  before?: Json;
  after?: Json;
  metadata?: Json;
}

/**
 * Records an audit event as the signed-in user (actor = auth.uid(), enforced in the database).
 * Prefer writing audit rows inside the same database function as the change (private.write_audit);
 * use this for server-side actions that are not database functions.
 * Fails loudly: a sensitive action without an audit trail must not look successful.
 */
export async function recordAuditEvent(supabase: UserClient, event: AuditEvent): Promise<number> {
  const { data, error } = await supabase.rpc("record_audit_event", {
    p_tenant_id: event.tenantId as string,
    p_branch_id: (event.branchId ?? null) as string,
    p_action: event.action,
    p_entity_type: event.entityType,
    p_entity_id: (event.entityId ?? null) as string,
    p_before: event.before ?? undefined,
    p_after: event.after ?? undefined,
    p_metadata: event.metadata ?? {},
  });
  if (error) throw new Error(`Audit write failed: ${error.message}`);
  return data as number;
}
