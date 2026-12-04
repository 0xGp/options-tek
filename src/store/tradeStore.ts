"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TradeMode } from "@/lib/deployments";
import { MARKETS, illustrativeQuote } from "@/lib/markets";
import {
  DEMO_POSITIONS,
  autoCloseReason,
  settleClose,
  unrealizedPnl,
  type CloseReason,
  type Position,
  type TradeSide,
  type TradeVenue,
} from "@/lib/positions";

export type Side = "call" | "put";

export type CloseReceipt = {
  id: string;
  symbol: string;
  side: TradeSide;
  realizedPnl: number;
  status: "closed" | "floored";
  reason: CloseReason;
  venue: TradeVenue;
  at: number;
};

type OpenArgs = {
  marketId: string;
  symbol: string;
  side: TradeSide;
  entry: number;
  leverage: number;
  margin: number;
  strike: number;
  days: number;
  hardFloor: boolean;
  venue?: TradeVenue;
  chainTx?: string;
};

type TradeState = {
  marketId: string;
  side: Side;
  days: number;
  strikeMode: "atm" | "custom";
  strike: number;
  budget: number;
  hardFloor: boolean;
  walletConnected: boolean;
  /** @deprecated use tradeMode */
  paperMode: boolean;
  tradeMode: TradeMode;
  engineOnline: boolean;
  positions: Position[];
  walletLabel: string;
  lastClose: CloseReceipt | null;
  lastChainTx: string | null;
  setMarketId: (id: string) => void;
  setSide: (side: Side) => void;
  setDays: (days: number) => void;
  setStrikeMode: (mode: "atm" | "custom") => void;
  setStrike: (strike: number) => void;
  /** Update ATM strike without flipping strikeMode to custom. */
  syncAtmStrike: (strike: number) => void;
  setBudget: (budget: number) => void;
  setHardFloor: (on: boolean) => void;
  connectWallet: () => void;
  disconnectWallet: () => void;
  setPaperMode: (on: boolean) => void;
  setTradeMode: (mode: TradeMode) => void;
  setEngineOnline: (online: boolean) => void;
  clearLastClose: () => void;
  openPosition: (args: OpenArgs) => Position;
  closePosition: (id: string, mark?: number, reason?: CloseReason) => CloseReceipt | null;
  updateMarks: (marks: Record<string, number>) => void;
  autoSettle: (now?: number) => void;
};

const defaultMarket = MARKETS[0];

function toReceipt(
  p: Position,
  settled: ReturnType<typeof settleClose>,
): CloseReceipt {
  return {
    id: p.id,
    symbol: p.symbol,
    side: p.side,
    realizedPnl: settled.realizedPnl ?? 0,
    status: settled.status === "floored" ? "floored" : "closed",
    reason: settled.closeReason ?? "manual",
    venue: p.venue ?? "paper",
    at: settled.closedAt ?? Date.now(),
  };
}

export const useTradeStore = create<TradeState>()(
  persist(
    (set, get) => ({
      marketId: defaultMarket.id,
      side: "call",
      days: 7,
      strikeMode: "atm",
      strike: defaultMarket.price,
      budget: 150,
      hardFloor: true,
      walletConnected: false,
      paperMode: true,
      tradeMode: "paper",
      engineOnline: false,
      positions: DEMO_POSITIONS,
      walletLabel: "0xf39F…2266",
      lastClose: null,
      lastChainTx: null,
      setMarketId: (id) => {
        const market = MARKETS.find((m) => m.id === id) ?? MARKETS[0];
        set((s) => ({
          marketId: id,
          strike: s.strikeMode === "atm" ? market.price : s.strike,
        }));
      },
      setSide: (side) => set({ side }),
      setDays: (days) => set({ days }),
      setStrikeMode: (mode) =>
        set((s) => {
          const market = MARKETS.find((m) => m.id === s.marketId) ?? MARKETS[0];
          return {
            strikeMode: mode,
            strike: mode === "atm" ? market.price : s.strike,
          };
        }),
      setStrike: (strike) => set({ strike, strikeMode: "custom" }),
      syncAtmStrike: (strike) => set({ strike }),
      setBudget: (budget) => set({ budget }),
      setHardFloor: (hardFloor) => set({ hardFloor }),
      connectWallet: () => set({ walletConnected: true }),
      disconnectWallet: () => set({ walletConnected: false }),
      setPaperMode: (paperMode) =>
        set({
          paperMode,
          tradeMode: paperMode ? "paper" : "elysium",
        }),
      setTradeMode: (tradeMode) =>
        set({
          tradeMode,
          paperMode: tradeMode === "paper",
        }),
      setEngineOnline: (engineOnline) => set({ engineOnline }),
      clearLastClose: () => set({ lastClose: null }),
      openPosition: (args) => {
        const lev = Math.max(1, args.leverage);
        const venue = args.venue ?? get().tradeMode;
        const pos: Position = {
          id: `pos-${Date.now().toString(36)}`,
          market: args.marketId,
          symbol: args.symbol,
          side: args.side,
          venue,
          entry: args.entry,
          mark: args.entry,
          leverage: lev,
          margin: args.margin,
          notional: args.margin * lev,
          strike: args.strike,
          days: args.days,
          hardFloor: args.hardFloor,
          status: "open",
          openedAt: Date.now(),
          chainTx: args.chainTx,
        };
        set((s) => ({
          positions: [pos, ...s.positions],
          walletConnected: true,
          lastChainTx: args.chainTx ?? s.lastChainTx,
        }));
        return pos;
      },
      closePosition: (id, mark, reason = "manual") => {
        const current = get().positions.find((p) => p.id === id);
        if (!current || current.status !== "open") return null;
        const settled = settleClose(current, mark ?? current.mark, reason);
        const receipt = toReceipt(current, settled);
        set((s) => ({
          lastClose: receipt,
          positions: s.positions.map((p) =>
            p.id === id ? { ...p, ...settled } : p,
          ),
        }));
        return receipt;
      },
      updateMarks: (marks) => {
        set((s) => {
          let lastClose = s.lastClose;
          let changed = false;
          const now = Date.now();
          const positions = s.positions.map((p) => {
            if (p.status !== "open") return p;
            const m = marks[p.symbol] ?? marks[p.market];
            const nextMark = m && m > 0 ? m : p.mark;
            const withMark = {
              ...p,
              venue: p.venue ?? ("paper" as TradeVenue),
              mark: nextMark,
              notional: p.margin * Math.max(1, p.leverage),
            };
            if (
              withMark.mark !== p.mark ||
              withMark.notional !== p.notional ||
              withMark.venue !== p.venue
            ) {
              changed = true;
            }
            const reason = autoCloseReason(withMark, now);
            if (!reason) return withMark;
            changed = true;
            const settled = settleClose(withMark, withMark.mark, reason);
            lastClose = toReceipt(withMark, settled);
            return { ...withMark, ...settled };
          });
          if (!changed && lastClose === s.lastClose) return s;
          return { positions, lastClose };
        });
      },
      autoSettle: (now = Date.now()) => {
        const open = get().positions.filter((p) => p.status === "open");
        if (open.length === 0) return;
        const due = open.some((p) => autoCloseReason(p, now));
        if (!due) return;
        set((s) => {
          let lastClose = s.lastClose;
          const positions = s.positions.map((p) => {
            if (p.status !== "open") return p;
            const reason = autoCloseReason(p, now);
            if (!reason) return p;
            const settled = settleClose(p, p.mark, reason);
            lastClose = toReceipt(p, settled);
            return { ...p, ...settled };
          });
          return { positions, lastClose };
        });
      },
    }),
    {
      name: "xperp-trade",
      partialize: (s) => ({
        positions: s.positions,
        walletConnected: s.walletConnected,
        paperMode: s.paperMode,
        tradeMode: s.tradeMode,
        walletLabel: s.walletLabel,
        budget: s.budget,
        hardFloor: s.hardFloor,
        days: s.days,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<TradeState>;
        const positions = (p.positions ?? current.positions).map((pos) => ({
          ...pos,
          venue: pos.venue ?? ("paper" as TradeVenue),
        }));
        const rawMode = p.tradeMode as string | undefined;
        const tradeMode: TradeMode =
          rawMode === "elysium" || rawMode === "testnet"
            ? "elysium"
            : rawMode === "paper"
              ? "paper"
              : p.paperMode === false
                ? "elysium"
                : "paper";
        const migratedPositions = positions.map((pos) => ({
          ...pos,
          venue:
            (pos.venue as string) === "testnet"
              ? ("elysium" as TradeVenue)
              : (pos.venue ?? ("paper" as TradeVenue)),
        }));
        return {
          ...current,
          ...p,
          positions: migratedPositions,
          tradeMode,
          paperMode: tradeMode === "paper",
        };
      },
    },
  ),
);

export function useQuote() {
  const marketId = useTradeStore((s) => s.marketId);
  const side = useTradeStore((s) => s.side);
  const days = useTradeStore((s) => s.days);
  const strike = useTradeStore((s) => s.strike);
  const budget = useTradeStore((s) => s.budget);

  const market = MARKETS.find((m) => m.id === marketId) ?? MARKETS[0];
  return {
    market,
    quote: illustrativeQuote({
      spot: market.price,
      strike,
      days,
      vol: market.vol,
      budget,
      side,
    }),
  };
}

/** Wait for persist rehydrate so SSR HTML matches the first client paint. */
export function useHasHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
    return useTradeStore.persist.onFinishHydration(() => setHydrated(true));
  }, []);
  return hydrated;
}

export function useModePositions() {
  const tradeMode = useTradeStore((s) => s.tradeMode);
  // Select stable refs only — never `.filter()` inside the selector (new array → React #185).
  const positions = useTradeStore((s) => s.positions);
  return positions.filter((p) => (p.venue ?? "paper") === tradeMode);
}

export function useOpenPositions() {
  const positions = useTradeStore((s) => s.positions);
  return positions.filter((p) => p.status === "open");
}

export function usePositionsPnl() {
  const tradeMode = useTradeStore((s) => s.tradeMode);
  const positions = useTradeStore((s) => s.positions);
  const modePositions = positions.filter(
    (p) => (p.venue ?? "paper") === tradeMode,
  );
  const open = modePositions.filter((p) => p.status === "open");
  const closed = modePositions.filter((p) => p.status !== "open");
  const unrealized = open.reduce((sum, p) => sum + unrealizedPnl(p), 0);
  const realized = closed.reduce((sum, p) => sum + (p.realizedPnl ?? 0), 0);
  return { open, closed, unrealized, realized, total: unrealized + realized };
}
