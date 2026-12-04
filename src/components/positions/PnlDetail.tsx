"use client";

import Link from "next/link";
import { DeskChrome, DeskPanel } from "@/components/desk/DeskChrome";
import { PnlBadge } from "@/components/desk/PnlBadge";
import { TradeActivity } from "@/components/desk/TradeActivity";
import { formatUsd } from "@/lib/markets";
import { priceReturn, roePct, unrealizedPnl } from "@/lib/positions";
import { useTradeStore } from "@/store/tradeStore";

export function PnlDetail({ id }: { id: string }) {
  const walletConnected = useTradeStore((s) => s.walletConnected);
  const connectWallet = useTradeStore((s) => s.connectWallet);
  const closePosition = useTradeStore((s) => s.closePosition);
  const position = useTradeStore((s) => s.positions.find((p) => p.id === id));

  if (!walletConnected) {
    return (
      <DeskChrome
        title="P&L"
        subtitle="Connect to view this position’s credit or debit."
        actions={
          <button
            type="button"
            onClick={connectWallet}
            className="rounded-lg bg-white px-4 py-2.5 text-[13px] font-semibold text-[#0b0b0b]"
          >
            Connect wallet
          </button>
        }
      >
        <DeskPanel className="px-6 py-16 text-center">
          <p className="text-[14px] text-white/50">
            Wallet required to open the P&amp;L card.
          </p>
        </DeskPanel>
      </DeskChrome>
    );
  }

  if (!position) {
    return (
      <DeskChrome title="P&L" subtitle="Position not found in this wallet.">
        <DeskPanel className="px-6 py-16 text-center">
          <p className="text-[14px] text-white/50">No position `{id}`.</p>
          <Link
            href="/positions"
            className="mt-4 inline-flex text-[13px] text-call underline-offset-2 hover:underline"
          >
            Back to positions
          </Link>
        </DeskPanel>
      </DeskChrome>
    );
  }

  const pnl =
    position.status === "open"
      ? unrealizedPnl(position)
      : (position.realizedPnl ?? 0);
  const retPct = roePct(position);
  const movePct = priceReturn(position) * 100;
  const long = position.side === "long";
  const credit = pnl >= 0;

  return (
    <DeskChrome
      title={`${position.symbol}-PERP`}
      subtitle={`${long ? "Long" : "Short"} · ${position.leverage}x · ${position.status}`}
      actions={
        <>
          <Link
            href="/positions"
            className="rounded-lg border border-white/20 px-4 py-2.5 text-[13px] text-white/80 hover:border-white/40"
          >
            All positions
          </Link>
          <Link
            href="/terminal"
            className="rounded-lg bg-white px-4 py-2.5 text-[13px] font-semibold text-[#0b0b0b]"
          >
            Trade
          </Link>
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <DeskPanel className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-white/40">
                {credit ? "Credit" : "Debit"} ·{" "}
                {position.status === "open" ? "unrealized" : "realized"}
              </div>
              <div className="mt-2">
                <PnlBadge value={pnl} size="lg" />
              </div>
              <div
                className={`mt-1 text-[13px] tabular-nums ${
                  credit ? "text-call" : "text-put"
                }`}
              >
                {retPct >= 0 ? "+" : ""}
                {retPct.toFixed(2)}% on margin
              </div>
              <div className="mt-1 text-[11px] text-white/40">
                Mark move {movePct >= 0 ? "+" : ""}
                {movePct.toFixed(2)}% × {position.leverage}x leverage
              </div>
            </div>
            <span
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase ${
                long ? "bg-call/15 text-call" : "bg-put/15 text-put"
              }`}
            >
              {position.side}
            </span>
          </div>

          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <Row label="Entry" value={formatUsd(position.entry, position.entry >= 1000 ? 0 : 2)} />
            <Row label="Mark" value={formatUsd(position.mark, position.mark >= 1000 ? 0 : 2)} />
            <Row label="Notional" value={formatUsd(position.notional, 0)} />
            <Row label="Margin / floor" value={formatUsd(position.margin, 0)} />
            <Row label="Leverage" value={`${position.leverage}x`} />
            <Row label="Term" value={`${position.days}d`} />
            <Row
              label="Opened"
              value={new Date(position.openedAt).toLocaleString()}
            />
            <Row
              label="Hard floor"
              value={position.hardFloor ? "On" : "Off"}
            />
          </dl>

          {position.status === "open" ? (
            <button
              type="button"
              onClick={() => closePosition(position.id)}
              className="mt-8 w-full rounded-lg border border-put/40 py-3 text-[13px] font-semibold text-put hover:bg-put/10 sm:w-auto sm:px-8"
            >
              Close &amp; lock P&amp;L
            </button>
          ) : (
            <p
              className={`mt-8 text-[13px] ${credit ? "text-call" : "text-put"}`}
            >
              {position.status === "floored"
                ? "Hard floor hit — max loss locked at margin."
                : credit
                  ? "Closed in profit — credit realized."
                  : "Closed at a loss — debit realized."}
            </p>
          )}
        </DeskPanel>

        <DeskPanel>
          <TradeActivity symbolFilter={position.symbol} dense />
        </DeskPanel>
      </div>
    </DeskChrome>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-white/10 pt-3">
      <dt className="text-[10px] uppercase tracking-[0.14em] text-white/40">
        {label}
      </dt>
      <dd className="mt-1 text-[14px] tabular-nums text-white/90">{value}</dd>
    </div>
  );
}
