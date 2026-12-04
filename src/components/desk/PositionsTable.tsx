"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PnlBadge } from "@/components/desk/PnlBadge";
import { formatUsd } from "@/lib/markets";
import {
  formatTermLeft,
  roePct,
  termRemainingMs,
  type Position,
  unrealizedPnl,
} from "@/lib/positions";
import { useHasHydrated, useTradeStore } from "@/store/tradeStore";

export function PositionsTable({
  positions,
  emptyHint = "No open positions yet.",
  compact = false,
}: {
  positions: Position[];
  emptyHint?: string;
  compact?: boolean;
}) {
  const hydrated = useHasHydrated();
  const walletConnected = useTradeStore((s) => s.walletConnected);
  const connectWallet = useTradeStore((s) => s.connectWallet);
  const closePosition = useTradeStore((s) => s.closePosition);
  const [now, setNow] = useState(0);
  const connected = hydrated && walletConnected;

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!connected) {
    return (
      <div className="flex flex-col items-start gap-3 px-4 py-8">
        <p className="max-w-[36ch] text-[13px] text-white/50">
          Start paper trade to see your book and live credit / debit P&amp;L.
        </p>
        <button
          type="button"
          onClick={connectWallet}
          className="rounded-lg bg-white px-4 py-2.5 text-[13px] font-semibold text-[#0b0b0b]"
        >
          Start paper trade
        </button>
      </div>
    );
  }

  if (positions.length === 0) {
    return (
      <div className="px-4 py-8 text-center">
        <p className="text-[13px] text-white/50">{emptyHint}</p>
        <Link
          href="/terminal"
          className="mt-3 inline-flex text-[13px] text-call underline-offset-2 hover:underline"
        >
          Open the terminal
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-white/10 text-[10px] uppercase tracking-[0.14em] text-white/40">
            <th className="px-4 py-2.5 font-medium">Market</th>
            <th className="px-3 py-2.5 font-medium">Side</th>
            <th className="px-3 py-2.5 font-medium text-right">Size</th>
            <th className="px-3 py-2.5 font-medium text-right">Entry</th>
            <th className="px-3 py-2.5 font-medium text-right">Mark</th>
            <th className="px-3 py-2.5 font-medium text-right">P&amp;L</th>
            {!compact && (
              <th className="px-3 py-2.5 font-medium text-right">Floor</th>
            )}
            <th className="px-4 py-2.5 font-medium text-right">Auto</th>
          </tr>
        </thead>
        <tbody>
          {positions.map((p) => {
            const pnl =
              p.status === "open" ? unrealizedPnl(p) : (p.realizedPnl ?? 0);
            const roe = roePct(p);
            const long = p.side === "long";
            const left =
              p.status === "open" ? termRemainingMs(p, now) : 0;
            return (
              <tr
                key={p.id}
                className="border-b border-white/[0.06] transition-colors hover:bg-white/[0.03]"
              >
                <td className="px-4 py-3">
                  <div className="font-semibold text-white">{p.symbol}-PERP</div>
                  <div className="text-[11px] text-white/35">
                    {p.leverage}x · {p.venue ?? "paper"} · {p.status}
                    {p.days ? ` · ${p.days}d term` : ""}
                    {p.chainTx ? " · on-chain" : ""}
                  </div>
                </td>
                <td className="px-3 py-3">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase ${
                      long ? "bg-call/15 text-call" : "bg-put/15 text-put"
                    }`}
                  >
                    {p.side}
                  </span>
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-white/85">
                  {formatUsd(p.notional, 0)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-white/70">
                  {formatUsd(p.entry, p.entry >= 1000 ? 0 : 2)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-white/85">
                  {formatUsd(p.mark, p.mark >= 1000 ? 0 : 2)}
                </td>
                <td className="px-3 py-3 text-right">
                  <PnlBadge value={pnl} size="sm" className="justify-end" />
                  <div
                    className={`mt-0.5 text-[10px] tabular-nums ${
                      roe >= 0 ? "text-call/80" : "text-put/80"
                    }`}
                  >
                    {roe >= 0 ? "+" : ""}
                    {roe.toFixed(1)}% · {p.leverage}x
                  </div>
                </td>
                {!compact && (
                  <td className="px-3 py-3 text-right tabular-nums text-white/55">
                    {formatUsd(p.margin, 0)}
                  </td>
                )}
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex flex-col items-end gap-1">
                    {p.status === "open" ? (
                      <>
                        <span className="text-[10px] uppercase tracking-[0.12em] text-white/40">
                          ends {formatTermLeft(left)}
                        </span>
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/pnl/${p.id}`}
                            className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-white/70 hover:border-white/30 hover:text-white"
                          >
                            P&amp;L
                          </Link>
                          <button
                            type="button"
                            onClick={() => closePosition(p.id)}
                            className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-white/70 hover:border-put/40 hover:text-put"
                          >
                            Close now
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <PnlBadge value={pnl} size="sm" />
                        <span
                          className={`text-[10px] uppercase tracking-[0.12em] ${
                            pnl < 0 ? "text-put" : "text-call"
                          }`}
                        >
                          {p.closeReason ?? p.status}
                        </span>
                        <Link
                          href={`/pnl/${p.id}`}
                          className="text-[11px] text-white/55 underline-offset-2 hover:text-white hover:underline"
                        >
                          Details
                        </Link>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
