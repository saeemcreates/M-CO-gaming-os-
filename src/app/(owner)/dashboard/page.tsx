import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Building2, KeyRound, Layers } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { StatCard } from "@/components/data/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getTenantContext } from "@/server/tenancy/context";
import { listBranches } from "@/modules/tenancy/services/branches";
import { MODULES, type ModuleStatus } from "@/modules/registry";

export const metadata: Metadata = { title: "Overview" };

const STATUS_VARIANT: Record<ModuleStatus, "outline" | "cyan" | "default" | "success"> = {
  planned: "outline",
  foundation: "cyan",
  building: "default",
  live: "success",
};

export default async function OwnerDashboard() {
  const ctx = await getTenantContext();
  if (!ctx) redirect("/no-access");
  const branches = await listBranches(ctx);
  const roadmap = MODULES.filter((m) => m.portals.includes("owner"));

  return (
    <>
      <PageHeader
        title={ctx.tenant.name}
        description={`Signed in as ${ctx.roleKey}. Live operations arrive with milestone M2.`}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Branches" value={branches.length} icon={<Building2 className="size-4" />} />
        <StatCard
          label="Your permissions"
          value={ctx.permissions.size}
          accent="cyan"
          icon={<KeyRound className="size-4" />}
        />
        <StatCard
          label="Modules live"
          value={`${MODULES.filter((m) => m.status === "live").length} / ${MODULES.length}`}
          accent="success"
          icon={<Layers className="size-4" />}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Branches</CardTitle>
            <CardDescription>Locations you can access.</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Name</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead className="pr-5">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {branches.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="pl-5 font-medium">{b.name}</TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs">{b.code}</TableCell>
                    <TableCell>{b.city ?? "—"}</TableCell>
                    <TableCell className="pr-5">
                      <Badge variant={b.status === "active" ? "success" : "outline"}>{b.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Build roadmap</CardTitle>
            <CardDescription>What is live and what is coming.</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableBody>
                {roadmap.map((m) => (
                  <TableRow key={m.key}>
                    <TableCell className="text-muted-foreground pl-5 font-mono text-xs">{m.milestone}</TableCell>
                    <TableCell className="font-medium">{m.name}</TableCell>
                    <TableCell className="pr-5 text-right">
                      <Badge variant={STATUS_VARIANT[m.status]}>{m.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
