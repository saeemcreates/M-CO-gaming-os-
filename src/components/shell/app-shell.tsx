import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Portal } from "@/modules/registry";
import type { PermissionKey } from "@/server/authz/permissions";
import { Brand } from "./brand";
import { NAV, PORTAL_LABEL } from "./nav";
import { SidebarNav } from "./sidebar-nav";

interface AppShellProps {
  portal: Portal;
  /** Context line under the brand, e.g. the café name. */
  workspaceName?: string;
  userLabel?: string | null;
  /** When given, nav items requiring a permission the user lacks are hidden. */
  permissions?: ReadonlySet<PermissionKey>;
  children: ReactNode;
}

export function AppShell({ portal, workspaceName, userLabel, permissions, children }: AppShellProps) {
  const items = NAV[portal].filter((i) => !i.permission || !permissions || permissions.has(i.permission));
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="border-sidebar-border bg-sidebar border-b md:sticky md:top-0 md:flex md:h-dvh md:w-64 md:flex-col md:border-r md:border-b-0">
        <div className="flex items-center justify-between px-4 py-4 md:px-5 md:py-5">
          <Brand subtitle={workspaceName ?? PORTAL_LABEL[portal]} />
          <div className="flex items-center gap-2 md:hidden">
            <span className="text-muted-foreground rounded-full border px-2 py-0.5 text-[10px] tracking-wider uppercase">
              {PORTAL_LABEL[portal]}
            </span>
            {userLabel ? (
              <form action="/auth/sign-out" method="post">
                <Button type="submit" variant="ghost" size="icon" aria-label="Sign out">
                  <LogOut aria-hidden />
                </Button>
              </form>
            ) : null}
          </div>
        </div>
        <div className="px-3 pb-3 md:flex-1 md:overflow-y-auto">
          <SidebarNav items={items} />
        </div>
        {userLabel ? (
          <div className="border-sidebar-border hidden border-t p-4 md:block">
            <div className="text-muted-foreground mb-2 truncate text-xs" title={userLabel}>
              {userLabel}
            </div>
            <form action="/auth/sign-out" method="post">
              <Button type="submit" variant="ghost" size="sm" className="w-full justify-start">
                <LogOut aria-hidden /> Sign out
              </Button>
            </form>
          </div>
        ) : null}
      </aside>
      <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
    </div>
  );
}
