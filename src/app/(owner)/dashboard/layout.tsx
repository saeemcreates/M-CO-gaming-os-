import { redirect } from "next/navigation";
import { AppShell } from "@/components/shell/app-shell";
import { requireSessionUser } from "@/server/auth/session";
import { getTenantContext } from "@/server/tenancy/context";

export default async function OwnerLayout({ children }: LayoutProps<"/dashboard">) {
  const user = await requireSessionUser("/dashboard");
  const ctx = await getTenantContext();
  if (!ctx) redirect("/no-access");
  // The owner dashboard needs reporting access; counter staff use the operations interface.
  if (!ctx.permissions.has("report.read")) redirect("/ops");
  return (
    <AppShell portal="owner" workspaceName={ctx.tenant.name} userLabel={user.email} permissions={ctx.permissions}>
      {children}
    </AppShell>
  );
}
