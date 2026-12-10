import type { z } from "zod";
import type { ActionResult } from "@/lib/result";
import { AppError, ValidationError } from "@/server/errors";
import type { PermissionKey } from "@/server/authz/permissions";
import { can, type PermissionSet } from "@/server/authz/policy";
import { ForbiddenError } from "@/server/errors";

/**
 * Standard pipeline for every mutation exposed to the UI:
 *   1. validate input with Zod  2. resolve the acting context  3. check permission
 *   4. run the domain service   5. map errors to a safe ActionResult (never leak internals).
 *
 * The context resolver is injected so this pipeline is unit-testable without Next.js or a database.
 */
export interface ActionDefinition<Schema extends z.ZodType, Ctx extends PermissionSet, Out> {
  input: Schema;
  permission: PermissionKey | null;
  resolveContext: () => Promise<Ctx>;
  handler: (input: z.infer<Schema>, ctx: Ctx) => Promise<Out>;
  onUnexpectedError?: (error: unknown) => void;
}

export function defineAction<Schema extends z.ZodType, Ctx extends PermissionSet, Out>(
  def: ActionDefinition<Schema, Ctx, Out>,
) {
  return async (rawInput: unknown): Promise<ActionResult<Out>> => {
    try {
      const parsed = def.input.safeParse(rawInput);
      if (!parsed.success) {
        const fieldErrors: Record<string, string[]> = {};
        for (const issue of parsed.error.issues) {
          const key = issue.path.join(".") || "_form";
          (fieldErrors[key] ??= []).push(issue.message);
        }
        throw new ValidationError(fieldErrors);
      }
      const ctx = await def.resolveContext();
      if (def.permission && !can(ctx, def.permission)) throw new ForbiddenError();
      const data = await def.handler(parsed.data, ctx);
      return { ok: true, data };
    } catch (error) {
      if (error instanceof AppError) {
        return { ok: false, error: { code: error.code, message: error.message, fieldErrors: error.fieldErrors } };
      }
      (def.onUnexpectedError ?? defaultErrorReporter)(error);
      return { ok: false, error: { code: "INTERNAL", message: "Something went wrong. Please try again." } };
    }
  };
}

function defaultErrorReporter(error: unknown) {
  // Replace with Sentry (free tier) when observability is added.
  console.error("[action] unexpected error", error);
}
