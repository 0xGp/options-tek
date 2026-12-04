export type Market = {
  id: string;
  symbol: string;
  name: string;
  price: number;
  vol: number;
  category: "crypto" | "equity" | "index" | "commodity";
  /** Binance USDT pair when live tape is available */
  pair?: string;
};

export const MARKETS: Market[] = [
  { id: "btc", symbol: "BTC", name: "Bitcoin", price: 97240, vol: 0.52, category: "crypto", pair: "BTCUSDT" },
  { id: "eth", symbol: "ETH", name: "Ethereum", price: 3420, vol: 0.61, category: "crypto", pair: "ETHUSDT" },
  { id: "sol", symbol: "SOL", name: "Solana", price: 188, vol: 0.72, category: "crypto", pair: "SOLUSDT" },
  { id: "xrp", symbol: "XRP", name: "XRP", price: 2.14, vol: 0.68, category: "crypto", pair: "XRPUSDT" },
  { id: "bnb", symbol: "BNB", name: "BNB", price: 640, vol: 0.48, category: "crypto", pair: "BNBUSDT" },
];

export const CRYPTO_MARKETS = MARKETS.filter((m) => m.category === "crypto");

export const TERM_PRESETS = [1, 3, 7, 14, 30] as const;

export function formatUsd(n: number, digits = 2) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: digits,
  }).format(n);
}

export function formatCompact(n: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(n);
}

/** Illustrative Black–Scholes ATM approx for UI mock quotes. */
export function illustrativeQuote(input: {
  spot: number;
  strike: number;
  days: number;
  vol: number;
  budget: number;
  side: "call" | "put";
}) {
  const T = Math.max(input.days, 1) / 365;
  const sigma = input.vol;
  const s = input.spot;
  const k = input.strike || input.spot;
  const d1 =
    (Math.log(s / k) + (0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T) || 1);
  const n = (x: number) => 0.5 * (1 + erf(x / Math.SQRT2));
  const pdf = (x: number) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
  const call = s * n(d1) - k * n(d1 - sigma * Math.sqrt(T));
  const put = call - s + k;
  const premium = Math.max(input.side === "call" ? call : put, 0.01);
  const units = input.budget / premium;
  const delta = input.side === "call" ? n(d1) : n(d1) - 1;
  const exposure = units * Math.abs(delta) * s;
  const fee = exposure * 0.0005;
  const fuel = Math.max(2, input.days * 0.35);

  return {
    premium,
    units,
    delta,
    exposure,
    fee,
    fuel,
    volatility: sigma,
    breakeven:
      input.side === "call" ? k + premium : Math.max(k - premium, 0),
  };
}

function erf(x: number) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  const t = 1 / (1 + p * ax);
  const y =
    1 -
    ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-ax * ax);
  return sign * y;
}
