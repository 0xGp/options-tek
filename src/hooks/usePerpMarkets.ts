"use client";

import { useEffect, useMemo, useState } from "react";

export type MarketSource = "hyperliquid";

export type PerpMarket = {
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
  source: MarketSource;
  pair?: string;
};

export function usePerpMarkets() {
  const [markets, setMarkets] = useState<PerpMarket[]>([]);
  const [status, setStatus] = useState<"loading" | "live" | "error">("loading");
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/perps/markets");
        if (!res.ok) throw new Error("bad");
        const data = (await res.json()) as {
          markets: PerpMarket[];
          at: number;
        };
        if (cancelled) return;
        setMarkets(data.markets ?? []);
        setAt(data.at ?? Date.now());
        setStatus("live");
      } catch {
        if (!cancelled) setStatus("error");
      }
    };
    load();
    const id = window.setInterval(load, 20_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return markets;
    return markets.filter(
      (m) =>
        m.symbol.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.id.includes(q),
    );
  }, [markets, query]);

  return {
    markets,
    filtered,
    status,
    query,
    setQuery,
    at,
    sources: { hyperliquid: markets.length },
  };
}
