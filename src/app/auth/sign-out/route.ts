import { NextResponse, type NextRequest } from "next/server";
import { createUserClient } from "@/server/db/server-client";

/** POST only, so a link or image tag on another site cannot sign users out. */
export async function POST(request: NextRequest) {
  const supabase = await createUserClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/login", request.url), { status: 303 });
}
