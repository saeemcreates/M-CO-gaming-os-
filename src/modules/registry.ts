/**
 * Module registry: the single list of business modules in the modular monolith.
 * docs/MODULES.md explains the rules; tests/unit/modules/registry.test.ts checks this file's integrity.
 *
 * status:
 *   planned     – designed, no code yet
 *   foundation  – schema/infra exists, no user-facing feature
 *   building    – in active development (current milestone)
 *   live        – shipped, tested end to end (backend + permissions)
 */
export type ModuleStatus = "planned" | "foundation" | "building" | "live";
export type Portal = "platform" | "owner" | "staff" | "customer" | "advertiser";

export interface ModuleDefinition {
  key: string;
  name: string;
  milestone: `M${number}`;
  status: ModuleStatus;
  portals: readonly Portal[];
  dependsOn: readonly string[];
  /** Permission module names (see PERMISSIONS[*].module) owned by this module. */
  permissionModules: readonly string[];
  summary: string;
}

export const MODULES: readonly ModuleDefinition[] = [
  {
    key: "platform",
    name: "Platform administration",
    milestone: "M1",
    status: "foundation",
    portals: ["platform"],
    dependsOn: [],
    permissionModules: [],
    summary: "Super admin: tenants, plans, support access.",
  },
  {
    key: "tenancy",
    name: "Cafés and branches",
    milestone: "M0",
    status: "foundation",
    portals: ["platform", "owner"],
    dependsOn: [],
    permissionModules: ["tenancy"],
    summary: "Tenants, branches, tenant context, white-label settings later.",
  },
  {
    key: "staff",
    name: "Staff, roles and permissions",
    milestone: "M1",
    status: "foundation",
    portals: ["owner"],
    dependsOn: ["tenancy"],
    permissionModules: ["staff"],
    summary: "Invite staff, assign roles, branch scoping.",
  },
  {
    key: "audit",
    name: "Audit log",
    milestone: "M0",
    status: "foundation",
    portals: ["owner", "platform"],
    dependsOn: ["tenancy"],
    permissionModules: ["audit"],
    summary: "Append-only record of sensitive actions.",
  },
  {
    key: "stations",
    name: "Stations and rate plans",
    milestone: "M2",
    status: "planned",
    portals: ["owner", "staff"],
    dependsOn: ["tenancy"],
    permissionModules: ["stations"],
    summary: "PS5/PC/VR stations, status, pricing rules.",
  },
  {
    key: "sessions",
    name: "Gaming sessions",
    milestone: "M2",
    status: "planned",
    portals: ["staff", "owner"],
    dependsOn: ["stations"],
    permissionModules: ["sessions"],
    summary: "Start/pause/end, live floor, server-side time billing.",
  },
  {
    key: "billing",
    name: "Bills and payments",
    milestone: "M3",
    status: "planned",
    portals: ["staff", "owner"],
    dependsOn: ["sessions", "ledger"],
    permissionModules: ["billing"],
    summary: "Bills, discounts with limits, split payments, voids.",
  },
  {
    key: "ledger",
    name: "Financial ledger",
    milestone: "M3",
    status: "foundation",
    portals: ["owner"],
    dependsOn: ["tenancy", "audit"],
    permissionModules: [],
    summary: "Append-only double-entry ledger behind bills, wallets and refunds.",
  },
  {
    key: "crm",
    name: "Customers (CRM)",
    milestone: "M4",
    status: "planned",
    portals: ["staff", "owner", "customer"],
    dependsOn: ["tenancy"],
    permissionModules: ["crm"],
    summary: "Customer profiles, visit history, spend.",
  },
  {
    key: "bookings",
    name: "Bookings",
    milestone: "M4",
    status: "planned",
    portals: ["staff", "owner", "customer"],
    dependsOn: ["stations", "crm"],
    permissionModules: ["bookings"],
    summary: "Station reservations by staff, later by customers.",
  },
  {
    key: "reports",
    name: "Reports and daily closing",
    milestone: "M5",
    status: "planned",
    portals: ["owner"],
    dependsOn: ["billing", "sessions"],
    permissionModules: ["reports"],
    summary: "Daily closing, utilisation, revenue, staff discounts.",
  },
  {
    key: "pos",
    name: "POS",
    milestone: "M6",
    status: "planned",
    portals: ["staff"],
    dependsOn: ["billing", "inventory"],
    permissionModules: ["pos"],
    summary: "Snacks and drinks at the counter.",
  },
  {
    key: "inventory",
    name: "Inventory",
    milestone: "M6",
    status: "planned",
    portals: ["owner"],
    dependsOn: ["tenancy"],
    permissionModules: ["inventory"],
    summary: "Products, stock movements, suppliers.",
  },
  {
    key: "expenses",
    name: "Expenses",
    milestone: "M6",
    status: "planned",
    portals: ["owner"],
    dependsOn: ["ledger"],
    permissionModules: ["expenses"],
    summary: "Rent, salaries, bills; feeds profit reports.",
  },
  {
    key: "wallet",
    name: "Customer wallet",
    milestone: "M7",
    status: "planned",
    portals: ["staff", "owner", "customer"],
    dependsOn: ["crm", "ledger"],
    permissionModules: ["wallet"],
    summary: "Prepaid balance on the ledger.",
  },
  {
    key: "loyalty",
    name: "Memberships and loyalty",
    milestone: "M7",
    status: "planned",
    portals: ["owner", "customer"],
    dependsOn: ["crm", "wallet"],
    permissionModules: ["loyalty"],
    summary: "Hour packs, memberships, points.",
  },
  {
    key: "customer_portal",
    name: "Customer portal",
    milestone: "M7",
    status: "planned",
    portals: ["customer"],
    dependsOn: ["crm", "bookings", "wallet"],
    permissionModules: [],
    summary: "Customer login, bookings, wallet, history.",
  },
  {
    key: "tournaments",
    name: "Tournaments",
    milestone: "M8",
    status: "planned",
    portals: ["owner", "staff", "customer"],
    dependsOn: ["crm", "billing"],
    permissionModules: ["tournaments"],
    summary: "Registration, entry fees, brackets, results pages.",
  },
  {
    key: "automation",
    name: "WhatsApp and workflow automation",
    milestone: "M9",
    status: "planned",
    portals: ["owner"],
    dependsOn: ["crm", "bookings"],
    permissionModules: ["automation"],
    summary: "Outbox events to n8n, WhatsApp templates.",
  },
  {
    key: "subscription",
    name: "SaaS subscriptions",
    milestone: "M10",
    status: "planned",
    portals: ["platform", "owner"],
    dependsOn: ["platform"],
    permissionModules: ["subscription"],
    summary: "Plans, invoices, Razorpay subscriptions.",
  },
  {
    key: "ai_assistant",
    name: "AI business assistant",
    milestone: "M11",
    status: "planned",
    portals: ["owner"],
    dependsOn: ["reports"],
    permissionModules: [],
    summary: "Questions over the café's own reports.",
  },
  {
    key: "advertising",
    name: "Advertising marketplace",
    milestone: "M12",
    status: "planned",
    portals: ["advertiser", "owner", "platform"],
    dependsOn: ["platform", "tenancy"],
    permissionModules: [],
    summary: "Brands buy screen/space slots in cafés.",
  },
  {
    key: "white_label",
    name: "White-label configuration",
    milestone: "M12",
    status: "planned",
    portals: ["platform", "owner"],
    dependsOn: ["tenancy", "subscription"],
    permissionModules: [],
    summary: "Custom branding and domains per tenant.",
  },
];

export function getModule(key: string): ModuleDefinition {
  const found = MODULES.find((m) => m.key === key);
  if (!found) throw new Error(`Unknown module ${key}`);
  return found;
}
