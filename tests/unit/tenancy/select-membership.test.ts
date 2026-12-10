import { describe, expect, it } from "vitest";
import { pickActiveMembership, type MembershipSummary } from "@/server/tenancy/select-membership";

const tA = { id: "t-a", name: "A", slug: "a" };
const tB = { id: "t-b", name: "B", slug: "b" };
const m = (id: string, tenant: typeof tA, branch: string | null): MembershipSummary => ({
  membershipId: id,
  tenant,
  branch: branch ? { id: branch, name: branch, code: branch.toUpperCase() } : null,
  roleKey: "staff",
  roleName: "Staff",
});

describe("pickActiveMembership", () => {
  it("uses the preferred tenant when the user belongs to it", () => {
    expect(pickActiveMembership([m("1", tA, null), m("2", tB, null)], { tenantId: "t-b" }).membershipId).toBe("2");
  });
  it("ignores a preferred tenant the user does not belong to (forged cookie)", () => {
    expect(pickActiveMembership([m("1", tA, null)], { tenantId: "t-evil" }).tenant.id).toBe("t-a");
  });
  it("prefers the requested branch membership", () => {
    const list = [m("1", tA, "b1"), m("2", tA, "b2")];
    expect(pickActiveMembership(list, { tenantId: "t-a", branchId: "b2" }).membershipId).toBe("2");
  });
  it("prefers tenant-wide membership when no branch is requested", () => {
    const list = [m("1", tA, "b1"), m("2", tA, null)];
    expect(pickActiveMembership(list, {}).membershipId).toBe("2");
  });
  it("throws on empty input", () => {
    expect(() => pickActiveMembership([], {})).toThrow();
  });
});
