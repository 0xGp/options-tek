import { NextRequest, NextResponse } from "next/server";

const HL_INFO =
  process.env.HYPERLIQUID_INFO_URL ?? "https://api.hyperliquid.xyz/info";

type HlTrade = {
  coin: string;
  side: "A" | "B";
  px: string;
  sz: string;
  time: number;
  hash: string;
  tid: number;
  users?: string[];
};

/**
 * Live Hyperliquid recentTrades — real wallets for Trade activity.
 * Docs: info endpoint `recentTrades` { coin }.
 * Side A = ask/sell → treat as short aggressor; B = bid/buy → long.
 */
export async function GET(req: NextRequest) {
  const coin = (req.nextUrl.searchParams.get("coin") || "BTC").toUpperCase();

  try {
    const res = await fetch(HL_INFO, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ type: "recentTrades", coin }),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: "Hyperliquid recentTrades failed", status: res.status },
        { status: 502 },
      );
    }

    const rows = (await res.json()) as HlTrade[];
    const trades = (Array.isArray(rows) ? rows : []).map((t) => {
      const px = Number(t.px);
      const sz = Number(t.sz);
      const side = t.side === "B" ? ("long" as const) : ("short" as const);
      const wallet = shorten(t.users?.[0] ?? t.hash);
      return {
        id: String(t.tid ?? `${t.hash}-${t.time}`),
        wallet,
        walletFull: t.users?.[0] ?? null,
        symbol: t.coin,
        side,
        sizeUsd: px * sz,
        sizeBase: sz,
        price: px,
        leverage: null as number | null,
        at: t.time,
        venue: "hyperliquid" as const,
        hash: t.hash,
      };
    });

    return NextResponse.json({
      source: "hyperliquid",
      coin,
      count: trades.length,
      at: Date.now(),
      trades,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load trades" },
      { status: 502 },
    );
  }
}

function shorten(addr: string): string {
  if (!addr) return "0x…";
  if (addr.startsWith("0x") && addr.length >= 10) {
    return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
  }
  return addr.slice(0, 10);
}
