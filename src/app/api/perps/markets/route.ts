import { NextResponse } from "next/server";

export type PerpMarketDto = {
  id: string;
  symbol: string;
  name: string;
  mark: number;
  oracle: number;
  funding: number;
  openInterest: number;
  volume24h: number;
  changePct: number;
  maxLeverage: number;
  szDecimals: number;
  onlyIsolated: boolean;
  source: "hyperliquid";
  pair?: string;
};

type HlUniverseItem = {
  name: string;
  szDecimals: number;
  maxLeverage: number;
  onlyIsolated?: boolean;
  isDelisted?: boolean;
};

type HlAssetCtx = {
  funding: string;
  openInterest: string;
  prevDayPx: string;
  dayNtlVlm: string;
  markPx: string;
  midPx: string | null;
  oraclePx: string;
};

const HL_INFO =
  process.env.HYPERLIQUID_INFO_URL ?? "https://api.hyperliquid.xyz/info";

/**
 * Best token list for paper long/short: Hyperliquid public perpetuals info.
 * Docs: https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/info-endpoint/perpetuals
 * `metaAndAssetCtxs` → universe + mark/oracle/funding/OI/volume.
 */
export async function GET() {
  try {
    const res = await fetch(HL_INFO, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ type: "metaAndAssetCtxs" }),
      cache: "no-store",
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: "Hyperliquid meta failed", status: res.status },
        { status: 502 },
      );
    }

    const payload = (await res.json()) as [
      { universe: HlUniverseItem[] },
      HlAssetCtx[],
    ];
    const [meta, ctxs] = payload;

    const markets = meta.universe
      .map((u, i) => {
        const ctx = ctxs[i];
        if (!ctx || u.isDelisted) return null;
        const mark = Number(ctx.markPx || ctx.midPx || ctx.oraclePx);
        if (!Number.isFinite(mark) || mark <= 0) return null;
        const prev = Number(ctx.prevDayPx);
        const changePct = prev > 0 ? ((mark - prev) / prev) * 100 : 0;
        return {
          id: u.name.toLowerCase(),
          symbol: u.name,
          name: u.name,
          mark,
          oracle: Number(ctx.oraclePx) || mark,
          funding: Number(ctx.funding) || 0,
          openInterest: Number(ctx.openInterest) || 0,
          volume24h: Number(ctx.dayNtlVlm) || 0,
          changePct,
          maxLeverage: u.maxLeverage,
          szDecimals: u.szDecimals,
          onlyIsolated: Boolean(u.onlyIsolated),
          source: "hyperliquid" as const,
          pair: binancePair(u.name) ?? `${u.name}USDT`,
        } satisfies PerpMarketDto;
      })
      .filter(Boolean)
      .sort(
        (a, b) => (b!.volume24h || 0) - (a!.volume24h || 0),
      ) as PerpMarketDto[];

    return NextResponse.json({
      mode: "paper",
      source: "hyperliquid",
      docs: "https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/info-endpoint/perpetuals",
      collateral: "USDC",
      count: markets.length,
      at: Date.now(),
      markets,
      highlights: {
        hype: markets.find((m) => m.symbol === "HYPE") ?? null,
        btc: markets.find((m) => m.symbol === "BTC") ?? null,
      },
      note: "Paper trade marks from HL. Activity uses recentTrades. Pinax/Nansen optional enrichers.",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load perp markets" },
      { status: 502 },
    );
  }
}

function binancePair(symbol: string): string | undefined {
  const map: Record<string, string> = {
    BTC: "BTCUSDT",
    ETH: "ETHUSDT",
    SOL: "SOLUSDT",
    XRP: "XRPUSDT",
    BNB: "BNBUSDT",
    DOGE: "DOGEUSDT",
    AVAX: "AVAXUSDT",
    LINK: "LINKUSDT",
    ADA: "ADAUSDT",
    SUI: "SUIUSDT",
    APT: "APTUSDT",
    ARB: "ARBUSDT",
    OP: "OPUSDT",
    HYPE: "HYPEUSDT",
    WIF: "WIFUSDT",
    TIA: "TIAUSDT",
    INJ: "INJUSDT",
    NEAR: "NEARUSDT",
    AAVE: "AAVEUSDT",
    UNI: "UNIUSDT",
    LTC: "LTCUSDT",
    DOT: "DOTUSDT",
    SEI: "SEIUSDT",
    JUP: "JUPUSDT",
    ONDO: "ONDOUSDT",
    WLD: "WLDUSDT",
    TRX: "TRXUSDT",
    TON: "TONUSDT",
  };
  return map[symbol];
}
