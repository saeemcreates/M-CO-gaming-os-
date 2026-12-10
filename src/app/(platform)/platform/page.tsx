import type { Metadata } from "next";
import { Building2, Store } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { StatCard } from "@/components/data/stat-card";
import { ComingSoon } from "@/components/shell/coming-soon";
import { createUserClient } from "@/server/db/server-client";

export const metadata: Metadata = { title: "Platform" };

export default async function PlatformHome() {
  const supabase = await createUserClient();
  // RLS lets platform admins read every tenant; anyone else would see only their own.
  const [{ count: tenantCount }, { count: branchCount }] = await Promise.all([
    supabase.from("tenants").select("id", { count: "exact", head: true }),
    supabase.from("branches").select("id", { count: "exact", head: true }),
  ]);

  return (
    <>
      <PageHeader title="Platform overview" description="All cafés on M&Co Café OS." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Cafés" value={tenantCount ?? 0} icon={<Building2 className="size-4" />} />
        <StatCard label="Branches" value={branchCount ?? 0} accent="cyan" icon={<Store className="size-4" />} />
      </div>
      <div className="mt-6">
        <ComingSoon title="Café onboarding and management" milestone="M1">
          Create cafés, invite owners and suspend accounts from here.
        </ComingSoon>
      </div>
    </>
  );
}
