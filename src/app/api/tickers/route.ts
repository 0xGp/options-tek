import { NextResponse } from "next/server";

const PAIRS = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "XRPUSDT", "BNBUSDT"] as const;

type Ticker24h = {
  symbol: string;
  lastPrice: string;
  priceChangePercent: string;
  highPrice: string;
  lowPrice: string;
  volume: string;
  quoteVolume: string;
};

/**
 * Live Binance 24h tickers for terminal market list.
 */
export async function GET() {
  try {
    const res = await fetch("https://api.binance.com/api/v3/ticker/24hr", {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      return NextResponse.json({ error: "Upstream tickers failed" }, { status: 502 });
    }
    const all = (await res.json()) as Ticker24h[];
    const wanted = new Set(PAIRS);
    const tickers = all
      .filter((t) => wanted.has(t.symbol as (typeof PAIRS)[number]))
      .map((t) => ({
        symbol: t.symbol.replace("USDT", ""),
        pair: t.symbol,
        price: Number(t.lastPrice),
        changePct: Number(t.priceChangePercent),
        high: Number(t.highPrice),
        low: Number(t.lowPrice),
        volume: Number(t.quoteVolume),
      }));

    return NextResponse.json({ tickers, at: Date.now() });
  } catch {
    return NextResponse.json({ error: "Failed to load tickers" }, { status: 502 });
  }
}
