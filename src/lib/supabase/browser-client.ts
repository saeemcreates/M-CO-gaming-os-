"use client";

import { createBrowserClient } from "@supabase/ssr";
import { publicEnv } from "@/lib/public-env";
import type { Database } from "@/server/db/database.types";

/**
 * Browser Supabase client. Use for realtime subscriptions and auth state only.
 * Business mutations go through server actions so validation, permissions and audit run server-side.
 */
export function createBrowserSupabaseClient() {
  const env = publicEnv();
  return createBrowserClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}
