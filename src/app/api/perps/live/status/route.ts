import { NextResponse } from "next/server";
import { getPerpChainStatus } from "@/lib/perpChain";

/** Live desk status — Elysium mainnet (or CHAIN_TARGET) PerpEngine readiness. */
export async function GET() {
  const status = await getPerpChainStatus();
  return NextResponse.json(status);
}
