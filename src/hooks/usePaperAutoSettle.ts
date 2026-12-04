"use client";

import { useEffect } from "react";
import { useTradeStore } from "@/store/tradeStore";

/**
 * Keeps paper positions alive: every second recalculates P&L triggers
 * and auto-closes on floor / take-profit / term expiry.
 */
export function usePaperAutoSettle(enabled = true) {
  const autoSettle = useTradeStore((s) => s.autoSettle);
  const hasOpen = useTradeStore((s) =>
    s.positions.some((p) => p.status === "open"),
  );

  useEffect(() => {
    if (!enabled || !hasOpen) return;
    autoSettle();
    const id = window.setInterval(() => autoSettle(), 1000);
    return () => window.clearInterval(id);
  }, [enabled, hasOpen, autoSettle]);
}
