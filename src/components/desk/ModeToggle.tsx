"use client";

import { useEffect, useState } from "react";
import type { TradeMode } from "@/lib/deployments";
import { useTradeStore } from "@/store/tradeStore";

export function ModeToggle() {
  const tradeMode = useTradeStore((s) => s.tradeMode);
  const setTradeMode = useTradeStore((s) => s.setTradeMode);
  const [chain, setChain] = useState<{
    online: boolean;
    name?: string;
    chainId?: number;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/perps/testnet/status");
        const data = (await res.json()) as {
          online: boolean;
          deployment?: { name: string; chainId: number };
        };
        if (cancelled) return;
        setChain({
          online: data.online,
          name: data.deployment?.name,
          chainId: data.deployment?.chainId,
        });
      } catch {
        if (!cancelled) setChain({ online: false });
      }
    };
    load();
    const id = window.setInterval(load, 15_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  const modes: { id: TradeMode; label: string }[] = [
    { id: "paper", label: "Paper" },
    { id: "elysium", label: "Elysium" },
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
            chain?.online ? "bg-call/15 text-call" : "bg-put/15 text-put"
          }`}
        >
          {chain?.online
            ? `${chain.name ?? "Elysium"} · ${chain.chainId}`
            : "RPC offline · sim book"}
        </span>
      )}
    </div>
  );
}
