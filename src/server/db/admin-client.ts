import "server-only";
import { createClient } from "@supabase/supabase-js";
import { serverEnv } from "@/server/env";
import type { Database } from "@/server/db/database.types";

/**
 * Supabase client with the SECRET key. It BYPASSES Row Level Security.
 *
 * Allowed only for: platform-admin operations, provisioning a new tenant, background jobs and
 * webhooks that have their own verification. Every call site must check authorization itself
 * and record an audit event. Never import this from a Client Component.
 */
export function createAdminClient() {
  const env = serverEnv();
  return createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
