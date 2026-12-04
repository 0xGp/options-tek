import { NextRequest, NextResponse } from "next/server";
import { seedCandles, type Candle } from "@/lib/candleSim";

type BinanceKline = [
  number,
  string,
  string,
  string,
  string,
  string,
  ...unknown[],
];

type HlCandle = {
  t: number;
  o: string;
  h: string;
  l: string;
  c: string;
  v: string;
};

const HL_INFO =
  process.env.HYPERLIQUID_INFO_URL ?? "https://api.hyperliquid.xyz/info";

/** Optional reverse-proxy prefix, e.g. https://your-worker.example/proxy?url= */
const MARKET_DATA_PROXY = process.env.MARKET_DATA_PROXY?.replace(/\/$/, "") ?? "";

const BINANCE_HOSTS = [
  "https://data-api.binance.vision",
  "https://api.binance.com",
  "https://api1.binance.com",
] as const;

/**
 * OHLC for the trailing ~30 days (4h bars).
 * Order: Hyperliquid → Binance Vision/API (via optional proxy) → seeded fallback.
 * Never returns 502 so the terminal chart stays usable on Vercel.
 */
export async function GET(request: NextRequest) {
  const raw =
    request.nextUrl.searchParams.get("coin") ??
    request.nextUrl.searchParams.get("symbol") ??
    "BTC";
  const coin = toHlCoin(raw);
  const pair = `${coin}USDT`;
  const end = Date.now();
  const start = end - 30 * 24 * 60 * 60 * 1000;

  const hl = await fetchHlCandles(coin, start, end);
  if (hl.length > 0) {
    return NextResponse.json({
      symbol: pair,
      coin,
      interval: "4h",
      source: "hyperliquid",
      from: hl[0]!.t,
      to: hl[hl.length - 1]!.t,
      candles: hl,
    });
  }

  const binance = await fetchBinanceCandles(pair, start, end);
  if (binance.candles.length > 0) {
    return NextResponse.json({
      symbol: pair,
      coin,
      interval: "4h",
      source: binance.source,
      from: start,
      to: end,
      candles: binance.candles,
    });
  }

  const fallback = seedCandles(180, seedPrice(coin), start);
  return NextResponse.json({
    symbol: pair,
    coin,
    interval: "4h",
    source: "fallback",
    from: start,
    to: end,
    candles: fallback,
  });
}

function toHlCoin(raw: string): string {
  const s = raw.trim().toUpperCase();
  if (!s) return "BTC";
  if (s.endsWith("USDT")) return s.slice(0, -4) || "BTC";
  if (s.endsWith("USD")) return s.slice(0, -3) || "BTC";
  return s.replace(/[^A-Z0-9]/g, "") || "BTC";
}

function viaProxy(url: string): string {
  if (!MARKET_DATA_PROXY) return url;
  // Supports either `...?url=` append or bare prefix + encoded target.
  if (MARKET_DATA_PROXY.includes("url=")) {
    return `${MARKET_DATA_PROXY}${encodeURIComponent(url)}`;
  }
  return `${MARKET_DATA_PROXY}/${encodeURIComponent(url)}`;
}

async function fetchHlCandles(
  coin: string,
  start: number,
  end: number,
): Promise<Candle[]> {
  try {
    const res = await fetch(HL_INFO, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        type: "candleSnapshot",
        req: { coin, interval: "4h", startTime: start, endTime: end },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    if (!res.ok) return [];
    const rows = (await res.json()) as HlCandle[];
    if (!Array.isArray(rows) || rows.length === 0) return [];
    return rows
      .map((row) => ({
        t: row.t,
        open: Number(row.o),
        high: Number(row.h),
        low: Number(row.l),
        close: Number(row.c),
        volume: Number(row.v),
      }))
      .filter(
        (c) =>
          Number.isFinite(c.open) &&
          Number.isFinite(c.close) &&
          c.open > 0 &&
          c.close > 0,
      );
  } catch {
    return [];
  }
}

async function fetchBinanceCandles(
  pair: string,
  start: number,
  end: number,
): Promise<{ candles: Candle[]; source: string }> {
  const path = `/api/v3/klines?symbol=${encodeURIComponent(pair)}&interval=4h&startTime=${start}&endTime=${end}&limit=1000`;

  const targets: { url: string; label: string }[] = [];
  for (const host of BINANCE_HOSTS) {
    const direct = `${host}${path}`;
    targets.push({ url: direct, label: host.includes("vision") ? "binance-vision" : "binance" });
    if (MARKET_DATA_PROXY) {
      targets.push({
        url: viaProxy(direct),
        label: "binance-proxy",
      });
    }
  }

  for (const target of targets) {
    try {
      const res = await fetch(target.url, {
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) continue;
      const raw = (await res.json()) as BinanceKline[];
      if (!Array.isArray(raw) || raw.length === 0) continue;
      return {
        source: target.label,
        candles: raw.map((row) => ({
          t: row[0],
          open: Number(row[1]),
          high: Number(row[2]),
          low: Number(row[3]),
          close: Number(row[4]),
          volume: Number(row[5]),
        })),
      };
    } catch {
      // try next host / proxy
    }
  }

  return { candles: [], source: "binance" };
}

function seedPrice(coin: string): number {
  switch (coin) {
    case "BTC":
      return 97_240;
    case "ETH":
      return 3_420;
    case "SOL":
      return 148;
    case "HYPE":
      return 28;
    default:
      return 100;
  }
}
