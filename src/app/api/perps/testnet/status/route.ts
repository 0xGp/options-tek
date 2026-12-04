import { NextResponse } from "next/server";
import { getPerpChainStatus } from "@/lib/perpChain";

/** @deprecated Prefer /api/perps/live/status — kept for older ModeToggle clients. */
export async function GET() {
  const status = await getPerpChainStatus();
  return NextResponse.json(status);
}
