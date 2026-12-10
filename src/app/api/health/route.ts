import { NextResponse } from "next/server";

/** Liveness probe for uptime monitors. Reveals nothing about configuration. */
export function GET() {
  return NextResponse.json({ status: "ok" }, { headers: { "cache-control": "no-store" } });
}
