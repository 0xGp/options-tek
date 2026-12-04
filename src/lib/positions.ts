export type TradeSide = "long" | "short";

export type TradeVenue = "paper" | "elysium";

export type PositionStatus = "open" | "closed" | "floored";

export type CloseReason =
  | "manual"
  | "floored"
  | "expired"
  | "take_profit";

export type Position = {
  id: string;
  market: string;
  symbol: string;
  side: TradeSide;
  /** paper = local sim · elysium = mainnet Orbit book (+ on-chain when RPC/contracts up) */
  venue: TradeVenue;
  /** Entry mark */
  entry: number;
  /** Live mark used for unrealized (updated when known) */
  mark: number;
  leverage: number;
  /** Margin / floor in USD */
  margin: number;
  /** Notional = margin * leverage */
  notional: number;
  strike: number;
  days: number;
  hardFloor: boolean;
  status: PositionStatus;
  openedAt: number;
  closedAt?: number;
  /** Realized PnL when closed; otherwise compute from mark */
  realizedPnl?: number;
  closeReason?: CloseReason;
  /** On-chain tx when venue=elysium and RPC succeeded */
  chainTx?: string;
};

/** Paper term speed: 1 ticket-day ≈ 30s so positions auto-settle in-session. */
export const PAPER_DAY_MS = 30_000;

export type TradeActivity = {
  id: string;
  wallet: string;
  symbol: string;
  side: TradeSide;
  sizeUsd: number;
  price: number;
  leverage: number;
  at: number;
  venue: "elysium" | "hyperliquid";
};

/** Round-trip fee on notional — keeps paper P&L slightly realistic. */
export const PAPER_FEE_BPS = 5; // 0.05%

/** Price move as a fraction (long: up is +, short: down is +). */
export function priceReturn(
  p: Pick<Position, "side" | "entry" | "mark">,
): number {
  if (p.entry <= 0 || p.mark <= 0) return 0;
  return p.side === "long"
    ? (p.mark - p.entry) / p.entry
    : (p.entry - p.mark) / p.entry;
}

/**
 * Paper P&L scales with the leverage you set:
 *   PnL = margin × leverage × priceReturn
 * (= notional × priceReturn). A 2% move at 5x ≈ ±10% on margin.
 */
export function rawPnl(
  p: Pick<Position, "side" | "entry" | "mark" | "margin" | "leverage" | "notional">,
): number {
  const lev = Math.max(1, p.leverage || 1);
  const notional =
    p.notional > 0 ? p.notional : Math.max(0, p.margin) * lev;
  return priceReturn(p) * notional;
}

/** Return on margin (ROE): priceReturn × leverage. */
export function roePct(p: Position): number {
  const lev = Math.max(1, p.leverage || 1);
  const pnl =
    p.status === "open" ? unrealizedPnl(p) : (p.realizedPnl ?? 0);
  if (p.margin <= 0) return priceReturn(p) * lev * 100;
  return (pnl / p.margin) * 100;
}

export function unrealizedPnl(p: Position): number {
  if (p.status !== "open") return p.realizedPnl ?? 0;
  let pnl = rawPnl(p);
  if (p.hardFloor && pnl < -p.margin) pnl = -p.margin;
  return pnl;
}

export function termEndsAt(p: Pick<Position, "openedAt" | "days">): number {
  return p.openedAt + Math.max(1, p.days) * PAPER_DAY_MS;
}

export function termRemainingMs(
  p: Pick<Position, "openedAt" | "days">,
  now = Date.now(),
): number {
  return Math.max(0, termEndsAt(p) - now);
}

export function formatTermLeft(ms: number): string {
  const s = Math.ceil(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}m ${r}s`;
}

/**
 * Decide if an open paper position should auto-close.
 * - floored: hard floor / max loss hit (−margin)
 * - take_profit: +100% on margin (PnL ≥ margin)
 * - expired: paper term elapsed
 */
export function autoCloseReason(
  p: Position,
  now = Date.now(),
): CloseReason | null {
  if (p.status !== "open") return null;
  const u = unrealizedPnl(p);
  if (p.hardFloor && u <= -p.margin + 1e-9) return "floored";
  if (u >= p.margin) return "take_profit";
  if (now >= termEndsAt(p)) return "expired";
  return null;
}

/**
 * Settle a paper close at `mark`.
 * Long loses when mark < entry; short loses when mark > entry.
 * Loss/profit size = margin × your leverage × move (fee on notional).
 * Hard floor: max debit = −margin (liquidation / floored).
 */
export function settleClose(
  p: Position,
  mark: number,
  reason: CloseReason = "manual",
): Pick<
  Position,
  "mark" | "status" | "closedAt" | "realizedPnl" | "closeReason"
> {
  const lev = Math.max(1, p.leverage || 1);
  const notional = p.margin * lev;
  const next = { ...p, mark, notional, leverage: lev };
  const fee = (notional * PAPER_FEE_BPS) / 10_000;
  let pnl = rawPnl(next) - fee;
  const hitFloor =
    reason === "floored" || (next.hardFloor && pnl <= -next.margin);
  if (hitFloor) pnl = -next.margin;
  return {
    mark,
    status: hitFloor ? "floored" : "closed",
    closedAt: Date.now(),
    realizedPnl: pnl,
    closeReason: hitFloor ? "floored" : reason,
  };
}

export function formatPnl(n: number, digits = 2): string {
  const abs = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: digits,
  }).format(Math.abs(n));
  if (n > 0) return `+${abs}`;
  if (n < 0) return `−${abs}`;
  return abs;
}

export function pnlTone(n: number): "profit" | "loss" | "flat" {
  if (n > 0.005) return "profit";
  if (n < -0.005) return "loss";
  return "flat";
}

/** No open seeds — paper auto-settle needs fresh openedAt from real trades. */
export const DEMO_POSITIONS: Position[] = [];

const WALLETS = [
  "0x7a2f…91c4",
  "0xb1e0…3af2",
  "0x44cd…88e1",
  "0x9f10…c02b",
  "0xde41…6a77",
  "0x12ab…f904",
  "0x88c3…1d0e",
  "0x5e92…aa41",
];

const SYMBOLS = ["HYPE", "BTC", "ETH", "SOL", "BNB", "DOGE", "SUI", "ARB"];

/** Plausible public tape for Trade activity (local, free, no API key). */
export function buildTradeActivity(seed = Date.now()): TradeActivity[] {
  const out: TradeActivity[] = [];
  for (let i = 0; i < 24; i++) {
    const symbol = SYMBOLS[i % SYMBOLS.length];
    const side: TradeSide = i % 3 === 0 ? "short" : "long";
    const base =
      symbol === "BTC"
        ? 95_000
        : symbol === "ETH"
          ? 3_400
          : symbol === "HYPE"
            ? 63
            : 20 + (i % 7) * 12;
    out.push({
      id: `act-${seed}-${i}`,
      wallet: WALLETS[i % WALLETS.length],
      symbol,
      side,
      sizeUsd: 250 + ((seed + i * 97) % 40) * 125,
      price: base * (1 + (((seed / 1000 + i) % 17) - 8) / 1000),
      leverage: [2, 3, 5, 8, 10][i % 5],
      at: seed - i * 18_000 - ((seed + i) % 7_000),
      venue: i % 4 === 0 ? "hyperliquid" : "elysium",
    });
  }
  return out;
}
