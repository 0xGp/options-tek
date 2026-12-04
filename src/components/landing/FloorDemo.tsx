"use client";

import { useMemo, useState } from "react";
import { GhostPill } from "@/components/ui/GhostPill";
import { formatCompact, formatUsd, illustrativeQuote } from "@/lib/markets";

export function FloorDemo() {
  const [side, setSide] = useState<"call" | "put">("call");
  const [budget, setBudget] = useState(150);
  const [days, setDays] = useState(7);

  const quote = useMemo(
    () =>
      illustrativeQuote({
        spot: 40,
        strike: 40,
        days,
        vol: 0.8,
        budget,
        side,
      }),
    [budget, days, side],
  );

  return (
    <section
      data-nav-surface="dark"
      className="bg-obsidian py-[calc(var(--section-gap)*2)] text-paper"
    >
      <div className="page-shell grid gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <div>
          <h2
            className="max-w-[12ch] font-roobert font-light"
            style={{
              fontSize: "clamp(2.25rem, 6vw, 4.875rem)",
              lineHeight: 1.1,
            }}
          >
            You were right. The wick took you out.
          </h2>
          <p className="mt-6 max-w-[42ch] text-[16px] leading-[1.45] text-paper/65">
            A stop is an order everyone can see coming. xperp has no stop. It has
            a floor you choose, and a perp that grows and melts like an option.
          </p>
        </div>

        <div className="border border-white/20 p-8">
          <div className="flex gap-3">
            <GhostPill
              tone={side === "call" ? "filled" : "dark"}
              className="!px-5 !py-2 !text-[13px]"
              onClick={() => setSide("call")}
            >
              Up · call
            </GhostPill>
            <GhostPill
              tone={side === "put" ? "filled" : "dark"}
              className="!px-5 !py-2 !text-[13px]"
              onClick={() => setSide("put")}
            >
              Down · put
            </GhostPill>
          </div>

          <label className="mt-10 block">
            <div className="mb-3 flex justify-between text-[12px] uppercase tracking-[0.18em] text-paper/55">
              <span>Most you can lose</span>
              <span className="tabular text-paper">{formatUsd(budget, 0)}</span>
            </div>
            <input
              type="range"
              min={20}
              max={1000}
              step={10}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full accent-paper"
            />
          </label>

          <label className="mt-8 block">
            <div className="mb-3 flex justify-between text-[12px] uppercase tracking-[0.18em] text-paper/55">
              <span>Days</span>
              <span className="tabular text-paper">{days}</span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="w-full accent-paper"
            />
          </label>

          <div className="mt-10 border-t border-white/15 pt-8">
            <div className="text-[29px] tabular leading-none text-paper">
              {formatCompact(quote.units)} HYPE · {formatUsd(quote.exposure, 0)}
            </div>
            <p className="mt-4 text-[12px] leading-[1.5] text-paper/45">
              Illustrative: HYPE at $40.00, volatility 80% a year, strike at the
              money. The terminal prices with live volatility.
            </p>
          </div>

          <div className="mt-8">
            <GhostPill href="/terminal" tone="dark" className="w-full">
              Open the terminal →
            </GhostPill>
          </div>
        </div>
      </div>
    </section>
  );
}
