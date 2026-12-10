"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createUserClient } from "@/server/db/server-client";
import { resolveHomePath } from "./home";
import { safeNextPath } from "./home-path";

const signInSchema = z.object({
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  next: z.string().optional(),
});

export interface SignInState {
  error?: string;
  fieldErrors?: Partial<Record<"email" | "password", string>>;
  email?: string;
}

export async function signInAction(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") || undefined,
  });
  if (!parsed.success) {
    const fieldErrors: SignInState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key === "email" || key === "password") fieldErrors[key] ??= issue.message;
    }
    return { fieldErrors, email: String(formData.get("email") ?? "") };
  }

  const supabase = await createUserClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    // Same message for unknown email and wrong password: don't reveal which accounts exist.
    return { error: "Email or password is incorrect.", email: parsed.data.email };
  }

  redirect(safeNextPath(parsed.data.next) ?? (await resolveHomePath()));
}
