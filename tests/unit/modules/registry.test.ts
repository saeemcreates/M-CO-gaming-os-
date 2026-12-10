import { describe, expect, it } from "vitest";
import { MODULES } from "@/modules/registry";
import { PERMISSIONS } from "@/server/authz/permissions";

describe("module registry", () => {
  it("has unique keys", () => {
    const keys = MODULES.map((m) => m.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("only depends on registered modules, with no self-dependency", () => {
    const keys = new Set(MODULES.map((m) => m.key));
    for (const m of MODULES) {
      for (const d of m.dependsOn) {
        expect(keys.has(d), `${m.key} depends on unknown ${d}`).toBe(true);
        expect(d).not.toBe(m.key);
      }
    }
  });

  it("has no dependency cycles", () => {
    const byKey = new Map(MODULES.map((m) => [m.key, m]));
    const visiting = new Set<string>();
    const done = new Set<string>();
    const visit = (key: string) => {
      if (done.has(key)) return;
      if (visiting.has(key)) throw new Error(`cycle at ${key}`);
      visiting.add(key);
      for (const d of byKey.get(key)!.dependsOn) visit(d);
      visiting.delete(key);
      done.add(key);
    };
    expect(() => MODULES.forEach((m) => visit(m.key))).not.toThrow();
  });

  it("every permission module is owned by exactly one registered module", () => {
    const permissionModules = new Set(Object.values(PERMISSIONS).map((p) => p.module));
    for (const pm of permissionModules) {
      const owners = MODULES.filter((m) => m.permissionModules.includes(pm));
      expect(
        owners.map((o) => o.key),
        `permission module ${pm}`,
      ).toHaveLength(1);
    }
  });

  it("nothing is marked live without tests (M0 ships no live business module)", () => {
    expect(MODULES.filter((m) => m.status === "live")).toEqual([]);
  });
});
