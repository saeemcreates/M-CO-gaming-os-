import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ALL_PERMISSIONS, PERMISSIONS } from "@/server/authz/permissions";
import { SYSTEM_ROLES } from "@/server/authz/roles";

const migrationsDir = path.resolve(__dirname, "../../../supabase/migrations");
const sql = readdirSync(migrationsDir)
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => readFileSync(path.join(migrationsDir, f), "utf8"))
  .join("\n");

function listInClause(marker: RegExp): string[] {
  const match = sql.match(marker);
  if (!match) throw new Error(`clause not found: ${marker}`);
  return [...match[1].matchAll(/'([a-z_.]+)'/g)].map((m) => m[1]).sort();
}

describe("permission catalog stays in sync with the database", () => {
  it("every code permission is seeded in SQL and vice versa", () => {
    const seeded = [...sql.matchAll(/^\s*\('([a-z_]+(?:\.[a-z_]+)+)',\s*'([a-z_]+)'/gm)].map((m) => ({
      key: m[1],
      module: m[2],
    }));
    expect(seeded.map((s) => s.key).sort()).toEqual([...ALL_PERMISSIONS].sort());
    for (const s of seeded) {
      expect(PERMISSIONS[s.key as keyof typeof PERMISSIONS].module).toBe(s.module);
    }
  });

  it("staff role permissions match SQL", () => {
    const staff = listInClause(/key = 'staff'\s+and p\.key in \(([\s\S]*?)\);/);
    expect(staff).toEqual([...SYSTEM_ROLES.staff.permissions].sort());
  });

  it("manager role permissions match SQL", () => {
    const excluded = listInClause(/key = 'manager'\s+and p\.key not in \(([\s\S]*?)\);/);
    const expected = ALL_PERMISSIONS.filter((p) => !excluded.includes(p)).sort();
    expect([...SYSTEM_ROLES.manager.permissions].sort()).toEqual(expected);
  });

  it("owner has every permission", () => {
    expect([...SYSTEM_ROLES.owner.permissions].sort()).toEqual([...ALL_PERMISSIONS].sort());
  });

  it("staff can never void or manage staff", () => {
    for (const p of ["billing.void", "session.void", "staff.manage", "audit.read", "report.financial"] as const) {
      expect(SYSTEM_ROLES.staff.permissions).not.toContain(p);
    }
  });
});
