"use client";

import Link from "next/link";
import { useEffect } from "react";
import { PnlBadge } from "@/components/desk/PnlBadge";
import { useTradeStore } from "@/store/tradeStore";

/** Shows realized credit/debit right after a paper close or floor hit. */
export function CloseReceiptToast() {
  const lastClose = useTradeStore((s) => s.lastClose);
  const clearLastClose = useTradeStore((s) => s.clearLastClose);

  useEffect(() => {
    if (!lastClose) return;
    const id = window.setTimeout(() => clearLastClose(), 8_000);
    return () => window.clearTimeout(id);
  }, [lastClose, clearLastClose]);

  if (!lastClose) return null;

  const loss = lastClose.realizedPnl < 0;
  const reason = lastClose.reason ?? "manual";
  const reasonLabel =
    reason === "floored"
      ? "Auto · floored (max loss)"
      : reason === "expired"
        ? "Auto · term ended"
        : reason === "take_profit"
          ? "Auto · take profit"
          : lastClose.venue === "elysium"
            ? "Live close"
            : "Paper close";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 right-6 z-[120] w-[min(100vw-2rem,340px)] rounded-xl border px-4 py-3 shadow-[0_16px_48px_rgba(0,0,0,0.45)] ${
        loss
          ? "border-put/40 bg-[#1a0f0f]/95 text-white"
          : "border-call/40 bg-[#0f1a14]/95 text-white"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[10px] uppercase tracking-[0.16em] text-white/45">
            {reasonLabel} · {lastClose.venue ?? "paper"} · {lastClose.side}{" "}
            {lastClose.symbol}
          </div>
          <div className="mt-1 text-[13px] text-white/70">
            {loss ? "Debit realized" : "Credit realized"}
          </div>
          <div className="mt-1">
            <PnlBadge value={lastClose.realizedPnl} size="lg" />
          </div>
        </div>
        <button
          type="button"
          onClick={clearLastClose}
          className="text-[12px] text-white/45 hover:text-white"
          aria-label="Dismiss"
        >
          ✕
        </button>
      </div>
      <Link
        href={`/pnl/${lastClose.id}`}
        className="mt-3 inline-flex text-[12px] text-white/70 underline-offset-2 hover:text-white hover:underline"
        onClick={clearLastClose}
      >
        Open P&amp;L card
      </Link>
    </div>
  );
}
