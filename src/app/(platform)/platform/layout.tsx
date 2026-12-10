import { redirect } from "next/navigation";
import { AppShell } from "@/components/shell/app-shell";
import { isPlatformAdmin, requireSessionUser } from "@/server/auth/session";

export default async function PlatformLayout({ children }: LayoutProps<"/platform">) {
  const user = await requireSessionUser("/platform");
  if (!(await isPlatformAdmin())) redirect("/");
  return (
    <AppShell portal="platform" workspaceName="Platform Admin" userLabel={user.email}>
      {children}
    </AppShell>
  );
}
