import { NextRequest, NextResponse } from "next/server";
import { openPerpOnChain } from "@/lib/perpChain";

/**
 * Live open on Elysium mainnet PerpEngine when contracts/RPC are ready.
 * Always returns enough for the desk to book the same venue-tagged position
 * (simOnly=true → local Live book with identical P&L / auto-close rules).
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      symbol: string;
      side: "long" | "short";
      entry: number;
      margin: number;
      leverage: number;
    };

    if (!body.symbol || !body.side || !(body.margin > 0) || !(body.leverage >= 1)) {
      return NextResponse.json(
        { ok: false, simOnly: true, error: "Invalid open payload" },
        { status: 400 },
      );
    }

    const result = await openPerpOnChain(body);
    return NextResponse.json(result, {
      status: result.ok ? 200 : result.simOnly ? 200 : 500,
    });
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        simOnly: true,
        error: e instanceof Error ? e.message : "live open failed",
      },
      { status: 500 },
    );
  }
}
