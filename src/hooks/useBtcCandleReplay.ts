"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { candleWindow, seedCandles, type Candle } from "@/lib/candleSim";

const DEFAULT_WINDOW = 36;
const TICK_MS = 80;
const BAR_MS = 1100;

export function useBtcCandleReplay(
  windowSize = DEFAULT_WINDOW,
  pair = "BTCUSDT",
) {
  const historyRef = useRef<Candle[]>([]);
  const cursorRef = useRef(0);
  const [candles, setCandles] = useState<Candle[]>([]);
  const [playing, setPlaying] = useState(true);
  const [status, setStatus] = useState<"loading" | "live" | "fallback">("loading");
  const [rangeLabel, setRangeLabel] = useState("Last 30 days");

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    setPlaying(true);

    (async () => {
      try {
        const coin = pair.replace(/USDT$/i, "").replace(/USD$/i, "") || "BTC";
        const res = await fetch(
          `/api/btc-candles?coin=${encodeURIComponent(coin)}&symbol=${encodeURIComponent(pair)}`,
        );
        if (!res.ok) throw new Error("bad status");
        const data = (await res.json()) as {
          candles: Candle[];
          from: number;
          to: number;
          source?: string;
        };
        if (cancelled) return;
        if (!data.candles?.length) throw new Error("empty");

        historyRef.current = data.candles;
        const start = Math.max(windowSize, Math.floor(data.candles.length * 0.35));
        cursorRef.current = start;
        setCandles(data.candles.slice(Math.max(0, start - windowSize), start));
        const live = data.source !== "fallback";
        setStatus(live ? "live" : "fallback");
        setRangeLabel(
          live
            ? `${fmtDay(data.from)} → ${fmtDay(data.to)}`
            : "Illustrative path",
        );
      } catch {
        if (cancelled) return;
        const fallback = seedCandles(90);
        historyRef.current = fallback;
        cursorRef.current = windowSize;
        setCandles(fallback.slice(0, windowSize));
        setStatus("fallback");
        setRangeLabel("Illustrative path");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [windowSize, pair]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setPlaying(false);
      return;
    }
    if (!playing || status === "loading") return;

    let barElapsed = 0;
    const id = window.setInterval(() => {
      const history = historyRef.current;
      if (history.length === 0) return;

      barElapsed += TICK_MS;
      const formProgress = Math.min(1, barElapsed / BAR_MS);
      let cursor = cursorRef.current;
      if (cursor < windowSize) cursor = windowSize;
      if (cursor > history.length) cursor = windowSize;

      const end = Math.min(cursor, history.length);
      const slice = history.slice(Math.max(0, end - windowSize), end);
      if (slice.length === 0) return;

      const formingSrc = slice[slice.length - 1];
      const formed = morphCandle(formingSrc, formProgress);
      setCandles([...slice.slice(0, -1), formed]);

      if (barElapsed >= BAR_MS) {
        barElapsed = 0;
        cursorRef.current = cursor + 1;
        if (cursorRef.current > history.length) {
          cursorRef.current = windowSize;
        }
        const nextEnd = Math.min(cursorRef.current, history.length);
        setCandles(history.slice(Math.max(0, nextEnd - windowSize), nextEnd));
      }
    }, TICK_MS);

    return () => window.clearInterval(id);
  }, [playing, status, windowSize]);

  const visible = useMemo(
    () => candleWindow(candles, windowSize),
    [candles, windowSize],
  );
  const last = visible[visible.length - 1];
  const first = visible[0];
  const change = last && first ? last.close - first.open : 0;
  const changePct = first ? (change / first.open) * 100 : 0;

  return {
    visible,
    last,
    first,
    change,
    changePct,
    up: change >= 0,
    playing,
    setPlaying,
    status,
    rangeLabel,
  };
}

function morphCandle(src: Candle, t: number): Candle {
  const p = easeOut(Math.min(1, Math.max(0, t)));
  const close = src.open + (src.close - src.open) * p;
  const highReveal = Math.min(1, p / 0.85);
  const high =
    p < 0.12
      ? Math.max(src.open, close)
      : src.open + (src.high - src.open) * highReveal;
  const low =
    p < 0.12
      ? Math.min(src.open, close)
      : src.open + (src.low - src.open) * highReveal;
  return {
    ...src,
    close,
    high: Math.max(high, close, src.open),
    low: Math.min(low, close, src.open),
    volume: src.volume * (0.35 + 0.65 * p),
  };
}

function easeOut(t: number) {
  return 1 - (1 - t) * (1 - t);
}

function fmtDay(ms: number) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(ms));
}
