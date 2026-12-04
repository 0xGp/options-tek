export type Candle = {
  t: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

/** Deterministic walk with clear green/red alternation for illustrative BTC candles. */
export function seedCandles(
  count: number,
  startPrice = 97240,
  startTime = Date.now() - count * 60_000,
): Candle[] {
  const out: Candle[] = [];
  let price = startPrice;

  for (let i = 0; i < count; i++) {
    // Flip direction often so red candles show clearly beside green.
    const down = i % 3 !== 0;
    const open = price;
    const magnitude = 90 + (i % 5) * 35 + Math.abs(Math.sin(i * 0.41)) * 120;
    const move = down ? -magnitude : magnitude;
    const close = Math.max(1000, open + move);
    const wickUp = 40 + (i % 4) * 28;
    const wickDn = 40 + (i % 5) * 24;
    const high = Math.max(open, close) + wickUp;
    const low = Math.min(open, close) - wickDn;
    const volume = 22 + Math.abs(move) * 0.1 + (i % 7) * 4;
    out.push({
      t: startTime + i * 60_000,
      open,
      high,
      low,
      close,
      volume,
    });
    price = close;
  }
  return out;
}

export function tickFormingCandle(candle: Candle, dt: number, bias = 0): Candle {
  const noise = (Math.random() - 0.5) * 55 * dt;
  const wave = Math.sin(performance.now() / 380) * 10;
  const drift = bias * 28 * dt + noise + wave * 0.15;
  const close = Math.max(candle.low + 2, candle.close + drift);
  return {
    ...candle,
    close,
    high: Math.max(candle.high, close, candle.open),
    low: Math.min(candle.low, close, candle.open),
    volume: candle.volume + Math.abs(drift) * 0.05 + Math.random() * 0.7,
  };
}

export function openNextCandle(prev: Candle, intervalMs = 60_000): Candle {
  const open = prev.close;
  // Start slightly red or green so the forming bar paints both colors over time.
  const kick = (Math.random() > 0.45 ? -1 : 1) * (12 + Math.random() * 40);
  const close = open + kick;
  return {
    t: prev.t + intervalMs,
    open,
    high: Math.max(open, close),
    low: Math.min(open, close),
    close,
    volume: 3 + Math.random() * 6,
  };
}

export function candleWindow(candles: Candle[], size: number): Candle[] {
  if (candles.length <= size) return candles;
  return candles.slice(candles.length - size);
}
