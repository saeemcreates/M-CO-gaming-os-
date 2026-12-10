import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { defineAction } from "@/server/http/action";
import { ConflictError } from "@/server/errors";
import type { PermissionSet } from "@/server/authz/policy";

const staffCtx: PermissionSet = { isPlatformAdmin: false, permissions: new Set(["session.operate"]) };
const input = z.object({ stationId: z.uuid() });
const validId = "6f1e2a8c-1b2c-4d3e-8f4a-5b6c7d8e9f00";

describe("defineAction pipeline", () => {
  it("returns validation errors per field without calling the handler", async () => {
    const handler = vi.fn();
    const action = defineAction({ input, permission: null, resolveContext: async () => staffCtx, handler });
    const result = await action({ stationId: "nope" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("VALIDATION");
      expect(result.error.fieldErrors?.stationId?.length).toBeGreaterThan(0);
    }
    expect(handler).not.toHaveBeenCalled();
  });

  it("denies when the permission is missing", async () => {
    const handler = vi.fn();
    const action = defineAction({ input, permission: "billing.void", resolveContext: async () => staffCtx, handler });
    const result = await action({ stationId: validId });
    expect(result).toEqual({ ok: false, error: expect.objectContaining({ code: "FORBIDDEN" }) });
    expect(handler).not.toHaveBeenCalled();
  });

  it("runs the handler when allowed", async () => {
    const action = defineAction({
      input,
      permission: "session.operate",
      resolveContext: async () => staffCtx,
      handler: async (i) => ({ started: i.stationId }),
    });
    expect(await action({ stationId: validId })).toEqual({ ok: true, data: { started: validId } });
  });

  it("passes domain errors through with their code", async () => {
    const action = defineAction({
      input,
      permission: null,
      resolveContext: async () => staffCtx,
      handler: async () => {
        throw new ConflictError("Station is already in use");
      },
    });
    expect(await action({ stationId: validId })).toEqual({
      ok: false,
      error: { code: "CONFLICT", message: "Station is already in use", fieldErrors: undefined },
    });
  });

  it("hides unexpected errors from the user", async () => {
    const report = vi.fn();
    const action = defineAction({
      input,
      permission: null,
      resolveContext: async () => staffCtx,
      handler: async () => {
        throw new Error("relation secret_table does not exist");
      },
      onUnexpectedError: report,
    });
    const result = await action({ stationId: validId });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("INTERNAL");
      expect(result.error.message).not.toContain("secret_table");
    }
    expect(report).toHaveBeenCalledOnce();
  });
});
