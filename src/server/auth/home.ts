import "server-only";
import { getTenantContext } from "@/server/tenancy/context";
import { isPlatformAdmin } from "./session";
import { homePathFor } from "./home-path";

export async function resolveHomePath(): Promise<string> {
  const ctx = await getTenantContext();
  return homePathFor({
    isPlatformAdmin: await isPlatformAdmin(),
    hasMembership: ctx !== null,
    permissions: ctx?.permissions ?? new Set(),
  });
}
