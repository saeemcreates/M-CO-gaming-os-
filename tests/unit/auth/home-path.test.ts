import { describe, expect, it } from "vitest";
import { homePathFor, safeNextPath } from "@/server/auth/home-path";

describe("homePathFor", () => {
  it("sends owners/managers to the dashboard", () => {
    expect(homePathFor({ isPlatformAdmin: false, hasMembership: true, permissions: new Set(["report.read"]) })).toBe(
      "/dashboard",
    );
  });
  it("sends counter staff to operations", () => {
    expect(homePathFor({ isPlatformAdmin: false, hasMembership: true, permissions: new Set(["station.read"]) })).toBe(
      "/ops",
    );
  });
  it("sends platform admins without a café to the platform console", () => {
    expect(homePathFor({ isPlatformAdmin: true, hasMembership: false, permissions: new Set() })).toBe("/platform");
  });
  it("sends unlinked users to no-access", () => {
    expect(homePathFor({ isPlatformAdmin: false, hasMembership: false, permissions: new Set() })).toBe("/no-access");
  });
});

describe("safeNextPath (open redirect protection)", () => {
  it.each(["/dashboard", "/ops?x=1"])("allows %s", (p) => expect(safeNextPath(p)).toBe(p));
  it.each(["https://evil.com", "//evil.com", "/\\evil.com", "javascript:alert(1)", "", null, undefined, "/x\n"])(
    "rejects %s",
    (p) => expect(safeNextPath(p as string)).toBeNull(),
  );
});
