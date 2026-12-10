import { redirect } from "next/navigation";
import { AppShell } from "@/components/shell/app-shell";
import { requireSessionUser } from "@/server/auth/session";
import { getTenantContext } from "@/server/tenancy/context";

export default async function StaffLayout({ children }: LayoutProps<"/ops">) {
  const user = await requireSessionUser("/ops");
  const ctx = await getTenantContext();
  if (!ctx) redirect("/no-access");
  if (!ctx.permissions.has("station.read")) redirect("/no-access");
  const workspace = ctx.branch ? `${ctx.tenant.name} · ${ctx.branch.name}` : ctx.tenant.name;
  return (
    <AppShell portal="staff" workspaceName={workspace} userLabel={user.email} permissions={ctx.permissions}>
      {children}
    </AppShell>
  );
}
