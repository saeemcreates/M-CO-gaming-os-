import { describe, expect, it } from "vitest";
import { can, canAll, canAny, type PermissionSet } from "@/server/authz/policy";

const set: PermissionSet = { isPlatformAdmin: false, permissions: new Set(["station.read", "session.operate"]) };

describe("policy helpers", () => {
  it("checks single permissions", () => {
    expect(can(set, "station.read")).toBe(true);
    expect(can(set, "billing.void")).toBe(false);
  });
  it("checks all / any", () => {
    expect(canAll(set, ["station.read", "session.operate"])).toBe(true);
    expect(canAll(set, ["station.read", "billing.void"])).toBe(false);
    expect(canAny(set, ["billing.void", "session.operate"])).toBe(true);
    expect(canAny(set, [])).toBe(false);
  });
  it("platform admin flag grants nothing by itself", () => {
    expect(can({ isPlatformAdmin: true, permissions: new Set() }, "billing.void")).toBe(false);
  });
});
