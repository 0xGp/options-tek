"use client";

import { useEffect } from "react";
import type { Market } from "@/lib/markets";
import { getResearch } from "@/lib/marketResearch";
import { MarketChart } from "@/components/markets/MarketChart";
import { GhostPill } from "@/components/ui/GhostPill";
import { formatUsd } from "@/lib/markets";
import { useTradeStore } from "@/store/tradeStore";

export function ResearchMagnifier({
  market,
  open,
  onClose,
}: {
  market: Market | null;
  open: boolean;
  onClose: () => void;
}) {
  const setMarketId = useTradeStore((s) => s.setMarketId);
  const research = market ? getResearch(market) : null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!market || !research) return null;

  return (
    <div
      className={`fixed inset-0 z-[120] ${open ? "pointer-events-auto" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      <button
        type="button"
        aria-label="Close research"
        onClick={onClose}
        className={`absolute inset-0 bg-black/55 backdrop-blur-md transition-opacity duration-500 ease-glide ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      <aside
        data-no-drag
        role="dialog"
        aria-modal="true"
        aria-label={`${market.symbol} research`}
        className="absolute inset-y-0 right-0 flex w-full max-w-[560px] flex-col border-l border-white/10 bg-panel/95 text-paper shadow-[-30px_0_80px_-28px_rgba(0,0,0,0.55)] backdrop-blur-2xl transition-transform duration-700 ease-glide"
        style={{
          transform: open ? "translateX(0)" : "translateX(104%)",
        }}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div>
            <div className="text-[12px] uppercase tracking-[0.2em] text-white/40">
              Research · magnifier
            </div>
            <h2
              className="mt-2 font-normal"
              style={{
                fontSize: "clamp(2rem, 5vw, 3rem)",
                lineHeight: 0.95,
                letterSpacing: "-0.03em",
              }}
            >
              {market.symbol}
            </h2>
            <p className="mt-2 text-[14px] text-white/50">
              {market.name} · {formatUsd(market.price, market.price > 100 ? 0 : 2)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-10 items-center justify-center rounded-full border border-white/25 text-paper transition-colors duration-500 ease-glide hover:border-white/60"
            aria-label="Close"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <div className="border border-white/10 bg-black/30 p-4">
            <MarketChart market={market} accent="#2ec48e" height={160} />
            <p className="mt-2 text-[11px] text-white/40">
              Illustrative path — not a live feed.
            </p>
          </div>

          <div className="mt-8 space-y-0">
            <StitchBand title="Thesis" body={research.thesis} first />
            <StitchBand title="Drivers" body={research.drivers.join(" · ")} />
            {research.blocks.map((b) => (
              <StitchBand key={b.title} title={b.title} body={b.body} />
            ))}
            <StitchBand title="How a long works" body={research.longExplainer} />
            <StitchBand title="Floor on xperp" body={research.floorNote} last />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 border-t border-white/10 px-6 py-5">
          <GhostPill
            href="/terminal"
            tone="dark"
            onClick={() => setMarketId(market.id)}
          >
            Trade {market.symbol}
          </GhostPill>
          <GhostPill href="#research" tone="dark" onClick={onClose}>
            Perp lab
          </GhostPill>
        </div>
      </aside>
    </div>
  );
}

function StitchBand({
  title,
  body,
  first,
  last,
}: {
  title: string;
  body: string;
  first?: boolean;
  last?: boolean;
}) {
  return (
    <article
      className={`relative border-x border-white/10 px-5 py-6 ${
        first ? "border-t" : ""
      } ${last ? "border-b" : ""}`}
    >
      <span
        aria-hidden
        className="absolute left-1/2 top-0 h-px w-8 -translate-x-1/2 bg-white/25"
      />
      <h3 className="text-[12px] uppercase tracking-[0.2em] text-white/40">
        {title}
      </h3>
      <p className="mt-3 max-w-[42ch] text-[15px] leading-[1.55] text-white/75">
        {body}
      </p>
    </article>
  );
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
      <path
        d="M1 1L13 13M13 1L1 13"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MagnifierIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M16.5 16.5L21 21"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
