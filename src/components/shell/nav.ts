import type { PermissionKey } from "@/server/authz/permissions";
import type { Portal } from "@/modules/registry";

export type NavIcon =
  | "home"
  | "building"
  | "users"
  | "shield"
  | "gamepad"
  | "timer"
  | "receipt"
  | "calendar"
  | "contact"
  | "chart"
  | "store"
  | "trophy"
  | "message"
  | "sparkles"
  | "megaphone"
  | "credit"
  | "settings";

export interface NavItem {
  label: string;
  href: string;
  icon: NavIcon;
  /** Milestone that ships this screen. Items whose milestone is not built render disabled. */
  milestone: string;
  available: boolean;
  permission?: PermissionKey;
}

export const NAV: Record<Portal, NavItem[]> = {
  platform: [
    { label: "Overview", href: "/platform", icon: "home", milestone: "M0", available: true },
    { label: "Cafés", href: "/platform/tenants", icon: "building", milestone: "M1", available: false },
    { label: "Subscriptions", href: "/platform/subscriptions", icon: "credit", milestone: "M10", available: false },
    { label: "Advertising", href: "/platform/ads", icon: "megaphone", milestone: "M12", available: false },
  ],
  owner: [
    { label: "Overview", href: "/dashboard", icon: "home", milestone: "M0", available: true },
    {
      label: "Branches",
      href: "/dashboard/branches",
      icon: "building",
      milestone: "M1",
      available: false,
      permission: "branch.read",
    },
    {
      label: "Staff & roles",
      href: "/dashboard/staff",
      icon: "users",
      milestone: "M1",
      available: false,
      permission: "staff.read",
    },
    {
      label: "Stations & rates",
      href: "/dashboard/stations",
      icon: "gamepad",
      milestone: "M2",
      available: false,
      permission: "station.read",
    },
    {
      label: "Bills & payments",
      href: "/dashboard/billing",
      icon: "receipt",
      milestone: "M3",
      available: false,
      permission: "billing.read",
    },
    {
      label: "Bookings",
      href: "/dashboard/bookings",
      icon: "calendar",
      milestone: "M4",
      available: false,
      permission: "booking.read",
    },
    {
      label: "Customers",
      href: "/dashboard/customers",
      icon: "contact",
      milestone: "M4",
      available: false,
      permission: "customer.read",
    },
    {
      label: "Reports",
      href: "/dashboard/reports",
      icon: "chart",
      milestone: "M5",
      available: false,
      permission: "report.read",
    },
    {
      label: "Tournaments",
      href: "/dashboard/tournaments",
      icon: "trophy",
      milestone: "M8",
      available: false,
      permission: "tournament.manage",
    },
    {
      label: "Automation",
      href: "/dashboard/automation",
      icon: "message",
      milestone: "M9",
      available: false,
      permission: "automation.manage",
    },
    {
      label: "Audit log",
      href: "/dashboard/audit",
      icon: "shield",
      milestone: "M1",
      available: false,
      permission: "audit.read",
    },
    {
      label: "Settings",
      href: "/dashboard/settings",
      icon: "settings",
      milestone: "M1",
      available: false,
      permission: "tenant.settings.read",
    },
  ],
  staff: [
    { label: "Floor", href: "/ops", icon: "timer", milestone: "M0", available: true },
    {
      label: "Bookings",
      href: "/ops/bookings",
      icon: "calendar",
      milestone: "M4",
      available: false,
      permission: "booking.read",
    },
    {
      label: "Counter sale",
      href: "/ops/pos",
      icon: "store",
      milestone: "M6",
      available: false,
      permission: "pos.sell",
    },
  ],
  customer: [{ label: "Home", href: "/portal", icon: "home", milestone: "M0", available: true }],
  advertiser: [{ label: "Home", href: "/ads", icon: "home", milestone: "M0", available: true }],
};

export const PORTAL_LABEL: Record<Portal, string> = {
  platform: "Platform Admin",
  owner: "Owner",
  staff: "Staff",
  customer: "Customer",
  advertiser: "Advertiser",
};
