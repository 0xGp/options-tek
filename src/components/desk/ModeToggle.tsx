"use client";

import { useEffect, useState } from "react";
import type { TradeMode } from "@/lib/deployments";
import { useTradeStore } from "@/store/tradeStore";

type ChainStatus = {
  online: boolean;
  ready: boolean;
  name?: string;
  chainId?: number;
  network?: string;
  error?: string;
};

/**
 * Desk mode switch:
 * - Paper — local book, HL marks, same P&L / floor / TP / term rules
 * - Live — Elysium mainnet book (+ on-chain when contracts/RPC are up)
 */
export function ModeToggle() {
  const tradeMode = useTradeStore((s) => s.tradeMode);
  const setTradeMode = useTradeStore((s) => s.setTradeMode);
  const setEngineOnline = useTradeStore((s) => s.setEngineOnline);
  const [chain, setChain] = useState<ChainStatus | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/perps/live/status");
        const data = (await res.json()) as {
          online: boolean;
          ready: boolean;
          chainId?: number;
          network?: string;
          error?: string;
          deployment?: { name: string; chainId: number };
        };
        if (cancelled) return;
        const next = {
          online: data.online,
          ready: data.ready,
          name: data.deployment?.name,
          chainId: data.chainId ?? data.deployment?.chainId,
          network: data.network,
          error: data.error,
        };
        setChain(next);
        setEngineOnline(Boolean(data.online && data.ready));
      } catch {
        if (!cancelled) {
          setChain({ online: false, ready: false });
          setEngineOnline(false);
        }
      }
    };
    load();
    const id = window.setInterval(load, 15_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [setEngineOnline]);

  const modes: { id: TradeMode; label: string; hint: string }[] = [
    { id: "paper", label: "Paper", hint: "Sim book" },
    { id: "elysium", label: "Live", hint: "Elysium mainnet" },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        className="inline-flex rounded-lg border border-white/15 bg-white/5 p-0.5"
        role="group"
        aria-label="Trading mode"
      >
        {modes.map((m) => {
          const on = tradeMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setTradeMode(m.id)}
              title={m.hint}
              aria-pressed={on}
              className={`rounded-md px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                on
                  ? "bg-white text-[#0b0b0b]"
                  : "text-white/60 hover:text-white"
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>
      {tradeMode === "elysium" && (
        <span
          className={`rounded-md px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
            chain?.online ? "bg-call/15 text-call" : "bg-amber-400/15 text-amber-200"
          }`}
        >
          {chain?.online
            ? `${chain.name ?? "Elysium"} · ${chain.chainId ?? 99901}`
            : "Live book · chain offline"}
        </span>
      )}
      {tradeMode === "paper" && (
        <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-white/50">
          Sim · no mainnet risk
        </span>
      )}
    </div>
  );
}
