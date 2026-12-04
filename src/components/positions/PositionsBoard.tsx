"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { CloseReceiptToast } from "@/components/desk/CloseReceiptToast";
import { DeskChrome, DeskPanel } from "@/components/desk/DeskChrome";
import { ModeToggle } from "@/components/desk/ModeToggle";
import { PnlBadge } from "@/components/desk/PnlBadge";
import { PositionsTable } from "@/components/desk/PositionsTable";
import { TradeActivity } from "@/components/desk/TradeActivity";
import { usePaperAutoSettle } from "@/hooks/usePaperAutoSettle";
import { formatUsd } from "@/lib/markets";
import {
  useHasHydrated,
  useModePositions,
  usePositionsPnl,
  useTradeStore,
} from "@/store/tradeStore";

export function PositionsBoard() {
  const hydrated = useHasHydrated();
  const walletConnected = useTradeStore((s) => s.walletConnected);
  const walletLabel = useTradeStore((s) => s.walletLabel);
  const tradeMode = useTradeStore((s) => s.tradeMode);
  const connectWallet = useTradeStore((s) => s.connectWallet);
  const positions = useModePositions();
  const { open, unrealized, realized, total } = usePositionsPnl();
  usePaperAutoSettle(true);

  const mode = hydrated ? tradeMode : "paper";
  const live = mode === "elysium";
  const modeLabel = live ? "Live" : "Paper";
  const connected = hydrated && walletConnected;

  return (
    <>
    <CloseReceiptToast />
    <DeskChrome
      title={`${modeLabel} P&L`}
      subtitle={
        live
          ? "Live Elysium mainnet book — same floor, TP, term, and leverage P&L as Paper. Green = credit."
          : "Paper sim book with Hyperliquid marks. Same rules as Live. Green = credit / profit."
      }
      actions={
        <>
          <ModeToggle />
          <Link
            href="/terminal"
            className="rounded-lg bg-white px-4 py-2.5 text-[13px] font-semibold text-[#0b0b0b]"
          >
            Trade
          </Link>
          {!connected ? (
            <button
              type="button"
              onClick={connectWallet}
              className="rounded-lg border border-white/20 px-4 py-2.5 text-[13px] font-medium text-white/80 hover:border-white/40"
            >
              Connect
            </button>
          ) : (
            <span className="rounded-lg border border-white/15 px-3 py-2 font-[family-name:var(--font-mono-face)] text-[12px] text-white/55">
              {modeLabel} · {walletLabel}
            </span>
          )}
        </>
      }
    >
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Stat
          label="Unrealized"
          value={<PnlBadge value={connected ? unrealized : 0} size="lg" />}
        />
        <Stat
          label="Realized"
          value={<PnlBadge value={connected ? realized : 0} size="lg" />}
        />
        <Stat
          label="Open margin"
          value={
            <span className="text-[22px] font-semibold tabular-nums text-white">
              {formatUsd(
                connected ? open.reduce((s, p) => s + p.margin, 0) : 0,
                0,
              )}
            </span>
          }
          hint={
            connected
              ? `${open.length} open · net ${total >= 0 ? "credit" : "debit"}`
              : "Connect to load book"
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
        <DeskPanel className="flex max-h-[70vh] min-h-0 flex-col overflow-hidden">
          <header className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-2.5">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
              Your book
            </h2>
            <span className="text-[11px] text-white/35">
              {connected ? `${positions.length} rows` : "Locked"}
            </span>
          </header>
          <div className="desk-scroll min-h-0 flex-1" data-lenis-prevent>
            <PositionsTable positions={connected ? positions : []} />
          </div>
        </DeskPanel>

        <DeskPanel className="flex max-h-[70vh] min-h-0 flex-col overflow-hidden">
          <TradeActivity />
        </DeskPanel>
      </div>
    </DeskChrome>
    </>
  );
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#101010] px-4 py-4">
      <div className="text-[10px] uppercase tracking-[0.16em] text-white/40">
        {label}
      </div>
      <div className="mt-2">{value}</div>
      {hint ? (
        <div className="mt-1 text-[11px] text-white/35">{hint}</div>
      ) : null}
    </div>
  );
}
