import { z } from "zod";

/** Input schema for creating a branch (used by the M1 branch form and server action). */
export const createBranchSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(120),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{2,16}$/, "Use 2–16 letters, digits or dashes"),
  city: z.string().trim().max(80).optional(),
  address: z.string().trim().max(300).optional(),
  timezone: z.string().default("Asia/Kolkata"),
});

export type CreateBranchInput = z.infer<typeof createBranchSchema>;
