"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CalendarDays,
  ChartColumn,
  Contact,
  CreditCard,
  Gamepad2,
  House,
  Megaphone,
  MessageCircle,
  Receipt,
  Settings,
  ShieldCheck,
  Sparkles,
  Store,
  Timer,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { NavIcon, NavItem } from "./nav";

const ICONS: Record<NavIcon, LucideIcon> = {
  home: House,
  building: Building2,
  users: Users,
  shield: ShieldCheck,
  gamepad: Gamepad2,
  timer: Timer,
  receipt: Receipt,
  calendar: CalendarDays,
  contact: Contact,
  chart: ChartColumn,
  store: Store,
  trophy: Trophy,
  message: MessageCircle,
  sparkles: Sparkles,
  megaphone: Megaphone,
  credit: CreditCard,
  settings: Settings,
};

export function SidebarNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const active = pathname === item.href;
        if (!item.available) {
          return (
            <span
              key={item.href}
              aria-disabled="true"
              title={`Arrives in milestone ${item.milestone}`}
              className="text-muted-foreground/60 flex shrink-0 cursor-not-allowed items-center gap-3 rounded-md px-3 py-2 text-sm"
            >
              <Icon className="size-4" aria-hidden />
              <span className="flex-1">{item.label}</span>
              <span className="bg-muted hidden rounded px-1.5 py-0.5 text-[10px] font-medium md:inline">
                {item.milestone}
              </span>
            </span>
          );
        }
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
            )}
          >
            <Icon className={cn("size-4", active && "text-primary")} aria-hidden />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
