import type { Market } from "@/lib/markets";

export type ResearchBlock = {
  title: string;
  body: string;
};

export type MarketResearch = {
  thesis: string;
  drivers: string[];
  blocks: ResearchBlock[];
  longExplainer: string;
  floorNote: string;
};

const SHARED_LONG =
  "A long on a perp is synthetic exposure: you profit if the mark rises, lose if it falls — without holding the asset. Funding periodically transfers between longs and shorts to keep the perp near spot.";

const SHARED_FLOOR =
  "On xperp, your budget is both premium and floor. The engine holds option-delta in the perp; if losses reach your budget, it closes — no resting stop sitting in the book.";

export const MARKET_RESEARCH: Record<string, MarketResearch> = {
  btc: {
    thesis:
      "Benchmark crypto risk. Liquidity is deepest; funding and basis are the main noise around conviction.",
    drivers: ["Macro liquidity", "ETF flows", "Funding pressure", "Open interest"],
    blocks: [
      {
        title: "What moves it",
        body: "BTC leads risk appetite across crypto. Large liquidations cascade through perps first — which is why a named floor matters more than a visible stop.",
      },
      {
        title: "How traders use the perp",
        body: "Express direction without custody friction, hedge spot inventory, or hold leveraged exposure sized to a max loss.",
      },
    ],
    longExplainer: SHARED_LONG,
    floorNote: SHARED_FLOOR,
  },
  eth: {
    thesis:
      "ETH mixes L1 usage, staking yield, and beta to BTC. Perps amplify that stack when gas and flows turn.",
    drivers: ["L1 activity", "Staking flows", "BTC beta", "Restaking narrative"],
    blocks: [
      {
        title: "What moves it",
        body: "Network demand and ETH/BTC relative strength often matter as much as dollar price. Funding can flip quickly around upgrades and narrative weeks.",
      },
      {
        title: "How traders use the perp",
        body: "Directional longs around catalysts, or short hedges against DeFi inventory without selling spot ETH.",
      },
    ],
    longExplainer: SHARED_LONG,
    floorNote: SHARED_FLOOR,
  },
  hype: {
    thesis:
      "Venue-native beta. Price often tracks Hyperliquid activity, points-era memory, and open interest on its own book.",
    drivers: ["Venue volume", "OI concentration", "Narrative reflexivity", "Liquidations"],
    blocks: [
      {
        title: "What moves it",
        body: "HYPE can gap when venue volume or liquidation cascades hit. Stops sitting in the book are easy to hunt — a floor enforced by an engine is the product claim.",
      },
      {
        title: "How traders use the perp",
        body: "Conviction on venue growth or mean-reversion after violent wicks, sized to a hard budget.",
      },
    ],
    longExplainer: SHARED_LONG,
    floorNote: SHARED_FLOOR,
  },
  sol: {
    thesis:
      "High-beta L1. Throughput narratives and meme-flow spillover make paths choppy relative to BTC.",
    drivers: ["L1 throughput", "Meme volume", "Validator health", "BTC beta"],
    blocks: [
      {
        title: "What moves it",
        body: "SOL tends to overshoot both ways. Perp funding often embeds that volatility before spot catches up.",
      },
      {
        title: "How traders use the perp",
        body: "Swing longs into momentum, or defined-risk expressions when implied moves look rich.",
      },
    ],
    longExplainer: SHARED_LONG,
    floorNote: SHARED_FLOOR,
  },
  xrp: {
    thesis:
      "Event and regulatory beta. Perps are where conviction trades when headlines arrive faster than spot depth.",
    drivers: ["Regulatory headlines", "ETF speculation", "Corridor narrative", "Liquidity gaps"],
    blocks: [
      {
        title: "What moves it",
        body: "Binary-feeling news can jump the mark. A resting stop is public intent; a floor is a private budget.",
      },
      {
        title: "How traders use the perp",
        body: "Position for event windows with a capped loss, or fade overextension after gaps.",
      },
    ],
    longExplainer: SHARED_LONG,
    floorNote: SHARED_FLOOR,
  },
  bnb: {
    thesis:
      "Exchange + L1 hybrid beta. Flows follow chain activity and venue incentives more than pure L1 fundamentals.",
    drivers: ["Chain activity", "Launchpad cycles", "Burn narrative", "Market-wide risk"],
    blocks: [
      {
        title: "What moves it",
        body: "BNB often tracks ecosystem campaigns and broader market risk. Perp OI can cluster around those windows.",
      },
      {
        title: "How traders use the perp",
        body: "Directional exposure without rotating spot inventory off-chain.",
      },
    ],
    longExplainer: SHARED_LONG,
    floorNote: SHARED_FLOOR,
  },
};

export function getResearch(market: Market): MarketResearch {
  return (
    MARKET_RESEARCH[market.id] ?? {
      thesis: `${market.name} trades as a perpetual. Research depth expands as the engine comes online.`,
      drivers: ["Spot lead", "Funding", "Open interest", "Liquidations"],
      blocks: [
        {
          title: "What moves it",
          body: "Illustrative copy until live research feeds ship. Use the terminal quote for live vol and delta.",
        },
      ],
      longExplainer: SHARED_LONG,
      floorNote: SHARED_FLOOR,
    }
  );
}

/** Deterministic illustrative path for Recharts — labeled synthetic in UI. */
export function buildSparkSeries(market: Market, points = 36) {
  const series: { t: number; price: number }[] = [];
  let price = market.price * 0.92;
  for (let i = 0; i < points; i++) {
    const wave =
      Math.sin(i / 3.2 + market.price / 1000) * market.vol * market.price * 0.04;
    const drift = (market.price - price) * 0.08;
    price = Math.max(market.price * 0.75, price + drift + wave);
    series.push({ t: i, price: Number(price.toFixed(4)) });
  }
  series[series.length - 1].price = market.price;
  return series;
}
