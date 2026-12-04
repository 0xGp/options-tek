"use client";

import { useEffect, useState } from "react";
import { formatUsd } from "@/lib/markets";

type LiveTrade = {
  id: string;
  wallet: string;
  symbol: string;
  side: "long" | "short";
  sizeUsd: number;
  price: number;
  at: number;
  venue: string;
};

export function TradeActivity({
  symbolFilter,
  dense = false,
}: {
  symbolFilter?: string;
  dense?: boolean;
}) {
  const [rows, setRows] = useState<LiveTrade[]>([]);
  const [status, setStatus] = useState<"loading" | "live" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    const coin = (symbolFilter || "BTC").toUpperCase();

    const load = async () => {
      try {
        const res = await fetch(`/api/perps/trades?coin=${encodeURIComponent(coin)}`);
        if (!res.ok) throw new Error("bad");
        const data = (await res.json()) as { trades: LiveTrade[] };
        if (cancelled) return;
        setRows(data.trades ?? []);
        setStatus("live");
      } catch {
        if (cancelled) return;
        // Keep last good tape on transient HL/Vercel blips instead of blanking the desk.
        setStatus((prev) => (prev === "live" ? "live" : "error"));
      }
    };

    load();
    const id = window.setInterval(load, 8_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [symbolFilter]);

  return (
    <section className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
        <div>
          <h2 className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
            Trade activity
          </h2>
          <p className="mt-0.5 text-[11px] text-white/35">
            HL recentTrades
            {symbolFilter ? ` · ${symbolFilter}` : " · BTC"}
          </p>
        </div>
        <span
          className={`rounded-md px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
            status === "live"
              ? "bg-call/15 text-call"
              : status === "error"
                ? "bg-put/15 text-put"
                : "bg-white/10 text-white/50"
          }`}
        >
          {status === "live" ? "Live" : status === "error" ? "Error" : "…"}
        </span>
      </header>
      <ul
        className="desk-scroll min-h-0 flex-1"
        data-lenis-prevent
        aria-live="polite"
      >
        {status === "loading" && (
          <li className="px-4 py-6 text-[12px] text-white/40">Loading tape…</li>
        )}
        {status === "error" && (
          <li className="px-4 py-6 text-[12px] text-put">
            Could not load Hyperliquid trades
          </li>
        )}
        {rows.map((r) => (
          <ActivityRow key={r.id} row={r} />
        ))}
      </ul>
    </section>
  );
}

function ActivityRow({ row }: { row: LiveTrade }) {
  const long = row.side === "long";
  return (
    <li className="grid grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-2 border-b border-white/[0.06] px-4 py-2.5 text-[12px]">
      <span
        className={`font-semibold uppercase ${long ? "text-call" : "text-put"}`}
      >
        {row.side}
      </span>
      <span className="min-w-0 truncate">
        <span className="font-medium text-white/90">{row.symbol}</span>
        <span className="text-white/35"> · </span>
        <span className="font-[family-name:var(--font-mono-face)] text-white/50">
          {row.wallet}
        </span>
        <span className="mt-0.5 block text-[10px] text-white/30">
          hyperliquid · {relativeTime(row.at)}
        </span>
      </span>
      <span className="text-right tabular-nums text-white/80">
        {formatUsd(row.sizeUsd, 0)}
        <span className="mt-0.5 block text-[10px] text-white/35">
          @ {formatUsd(row.price, row.price >= 1000 ? 0 : 2)}
        </span>
      </span>
    </li>
  );
}

function relativeTime(at: number): string {
  // Client-only relative clock — avoid Date.now during SSR/hydration.
  if (typeof window === "undefined") return "just now";
  const sec = Math.max(0, Math.floor((Date.now() - at) / 1000));
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  return `${Math.floor(min / 60)}h ago`;
}
