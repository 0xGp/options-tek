import { NextRequest, NextResponse } from "next/server";

type BinanceKline = [
  number,
  string,
  string,
  string,
  string,
  string,
  ...unknown[],
];

const ALLOWED = new Set([
  "BTCUSDT",
  "ETHUSDT",
  "SOLUSDT",
  "XRPUSDT",
  "BNBUSDT",
]);

/**
 * Crypto USDT OHLC for the trailing ~30 days (4h bars from Binance).
 */
export async function GET(request: NextRequest) {
  const rawSymbol = request.nextUrl.searchParams.get("symbol") ?? "BTCUSDT";
  const symbol = rawSymbol.toUpperCase();
  if (!ALLOWED.has(symbol)) {
    return NextResponse.json({ error: "Unsupported symbol" }, { status: 400 });
  }

  const end = Date.now();
  const start = end - 30 * 24 * 60 * 60 * 1000;
  const url = new URL("https://api.binance.com/api/v3/klines");
  url.searchParams.set("symbol", symbol);
  url.searchParams.set("interval", "4h");
  url.searchParams.set("startTime", String(start));
  url.searchParams.set("endTime", String(end));
  url.searchParams.set("limit", "1000");

  try {
    const res = await fetch(url.toString(), {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: "Upstream klines failed", status: res.status },
        { status: 502 },
      );
    }
    const raw = (await res.json()) as BinanceKline[];
    const candles = raw.map((row) => ({
      t: row[0],
      open: Number(row[1]),
      high: Number(row[2]),
      low: Number(row[3]),
      close: Number(row[4]),
      volume: Number(row[5]),
    }));

    return NextResponse.json({
      symbol,
      interval: "4h",
      from: start,
      to: end,
      candles,
    });
  } catch {
    return NextResponse.json({ error: "Failed to load candles" }, { status: 502 });
  }
}
