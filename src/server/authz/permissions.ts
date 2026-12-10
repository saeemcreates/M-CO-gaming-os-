/**
 * Permission catalog. Source of truth for code; mirrored in the database by
 * supabase/migrations/*_permission_catalog_and_system_roles.sql.
 * tests/unit/authz/catalog-sync.test.ts fails if the two drift apart.
 *
 * Naming: <resource>.<action>, lower_snake segments.
 */
export const PERMISSIONS = {
  "tenant.settings.read": { module: "tenancy", description: "View café business settings" },
  "tenant.settings.manage": { module: "tenancy", description: "Change café business settings and branding" },
  "branch.read": { module: "tenancy", description: "View branches" },
  "branch.manage": { module: "tenancy", description: "Create and edit branches" },
  "staff.read": { module: "staff", description: "View staff members and their roles" },
  "staff.manage": { module: "staff", description: "Invite, suspend and change roles of staff" },
  "audit.read": { module: "audit", description: "View the audit log" },
  "station.read": { module: "stations", description: "View stations and the live floor" },
  "station.manage": { module: "stations", description: "Create, edit and retire stations" },
  "rate.manage": { module: "stations", description: "Manage rate plans and pricing rules" },
  "session.operate": { module: "sessions", description: "Start, pause, resume, extend and end gaming sessions" },
  "session.void": { module: "sessions", description: "Void a gaming session" },
  "billing.read": { module: "billing", description: "View bills and payments" },
  "billing.collect": { module: "billing", description: "Record payments against bills" },
  "billing.discount": { module: "billing", description: "Apply discounts up to the staff limit" },
  "billing.discount_override": { module: "billing", description: "Apply discounts above the staff limit" },
  "billing.void": { module: "billing", description: "Void or refund a bill" },
  "booking.read": { module: "bookings", description: "View bookings" },
  "booking.manage": { module: "bookings", description: "Create, change and cancel bookings" },
  "customer.read": { module: "crm", description: "View customers" },
  "customer.manage": { module: "crm", description: "Create and edit customers" },
  "report.read": { module: "reports", description: "View operational reports" },
  "report.financial": { module: "reports", description: "View revenue and financial reports" },
  "pos.sell": { module: "pos", description: "Sell products at the counter" },
  "inventory.manage": { module: "inventory", description: "Manage products and stock" },
  "expense.manage": { module: "expenses", description: "Record and edit expenses" },
  "membership.manage": { module: "loyalty", description: "Manage membership plans and loyalty rules" },
  "wallet.adjust": { module: "wallet", description: "Credit or debit customer wallets manually" },
  "tournament.manage": { module: "tournaments", description: "Create and run tournaments" },
  "automation.manage": { module: "automation", description: "Configure WhatsApp messages and workflows" },
  "subscription.manage": { module: "subscription", description: "Manage the café's M&Co subscription and invoices" },
} as const satisfies Record<string, { module: string; description: string }>;

export type PermissionKey = keyof typeof PERMISSIONS;

export const ALL_PERMISSIONS = Object.keys(PERMISSIONS) as PermissionKey[];

export function isPermissionKey(value: string): value is PermissionKey {
  return Object.prototype.hasOwnProperty.call(PERMISSIONS, value);
}
