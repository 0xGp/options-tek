import { NextRequest, NextResponse } from "next/server";
import { openPerpOnChain } from "@/lib/perpChain";

/** @deprecated Prefer /api/perps/live/open */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      symbol: string;
      side: "long" | "short";
      entry: number;
      margin: number;
      leverage: number;
    };
    const result = await openPerpOnChain(body);
    return NextResponse.json(result, {
      status: result.ok ? 200 : 503,
    });
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        simOnly: true,
        error: e instanceof Error ? e.message : "open failed",
      },
      { status: 500 },
    );
  }
}
