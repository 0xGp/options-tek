"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CandleReplayCanvas } from "@/components/charts/CandleReplayCanvas";
import { CloseReceiptToast } from "@/components/desk/CloseReceiptToast";
import { DeskPanel } from "@/components/desk/DeskChrome";
import { ModeToggle } from "@/components/desk/ModeToggle";
import { PositionsTable } from "@/components/desk/PositionsTable";
import { PnlBadge } from "@/components/desk/PnlBadge";
import { TradeActivity } from "@/components/desk/TradeActivity";
import { useBtcCandleReplay } from "@/hooks/useBtcCandleReplay";
import { usePaperAutoSettle } from "@/hooks/usePaperAutoSettle";
import { usePerpMarkets, type PerpMarket } from "@/hooks/usePerpMarkets";
import { TERM_PRESETS, formatUsd } from "@/lib/markets";
import {
  useModePositions,
  usePositionsPnl,
  useTradeStore,
} from "@/store/tradeStore";

/**
 * Trading desk — Paper or Live (Elysium mainnet):
 * - Tokens + marks: Hyperliquid metaAndAssetCtxs
 * - Activity: Hyperliquid recentTrades
 * - Same P&L / floor / TP / term logic in both modes
 * - Live tries on-chain open; falls back to Live sim book if RPC/contracts offline
 */
export function TerminalBoard() {
  const {
    side,
    days,
    strikeMode,
    strike,
    budget,
    hardFloor,
    walletConnected,
    tradeMode,
    setSide,
    setDays,
    setStrikeMode,
    setStrike,
    syncAtmStrike,
    setBudget,
    setHardFloor,
    connectWallet,
    openPosition,
    updateMarks,
  } = useTradeStore();
  const positions = useModePositions();
  const { open: openBook, unrealized } = usePositionsPnl();
  usePaperAutoSettle(true);

  const { filtered, status: marketsStatus, query, setQuery, at } =
    usePerpMarkets();
  const [selected, setSelected] = useState<PerpMarket | null>(null);
  const [orderType, setOrderType] = useState<"market" | "limit">("market");
  const [leverage, setLeverage] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [marketsOpen, setMarketsOpen] = useState(true);

  const market = selected ?? filtered[0] ?? null;
  const pair = market?.pair ?? (market ? `${market.symbol}USDT` : "BTCUSDT");
  const maxLev = market?.maxLeverage ?? 20;

  const {
    visible,
    last,
    up: tapeUp,
    status: tapeStatus,
    playing,
    setPlaying,
  } = useBtcCandleReplay(48, pair);

  useEffect(() => {
    if (!selected && filtered.length > 0) {
      const prefer =
        filtered.find((m) => m.symbol === "HYPE") ??
        filtered.find((m) => m.symbol === "BTC") ??
        filtered[0];
      setSelected(prefer);
    }
  }, [filtered, selected]);

  useEffect(() => {
    if (!market) return;
    const next = Math.min(leverage, market.maxLeverage);
    if (next !== leverage) setLeverage(next);
  }, [market, leverage]);

  useEffect(() => {
    if (filtered.length === 0) return;
    const marks: Record<string, number> = {};
    for (const m of filtered) {
      if (m.mark > 0) {
        marks[m.symbol] = m.mark;
        marks[m.id] = m.mark;
      }
    }
    updateMarks(marks);
  }, [filtered, updateMarks]);

  const mark = market?.mark ?? last?.close ?? 0;
  const changePct = market?.changePct ?? 0;
  const markUp = changePct >= 0;
  const priceDigits =
    mark >= 1000 ? 0 : mark >= 10 ? 2 : mark >= 1 ? 4 : 6;

  useEffect(() => {
    if (strikeMode !== "atm" || mark <= 0) return;
    const next = Number(mark.toFixed(priceDigits));
    if (next === strike) return;
    syncAtmStrike(next);
  }, [mark, market?.id, strikeMode, strike, syncAtmStrike, priceDigits]);

  const long = side === "call";
  const sizeNotional = budget * leverage;

  const live = tradeMode === "elysium";
  const modeLabel = live ? "Live" : "Paper";

  const onSubmit = async () => {
    if (!walletConnected) {
      connectWallet();
      return;
    }
    if (!market || mark <= 0 || submitting) return;
    setSubmitting(true);
    let chainTx: string | undefined;
    try {
      if (live) {
        try {
          const res = await fetch("/api/perps/live/open", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              symbol: market.symbol,
              side: long ? "long" : "short",
              entry: mark,
              margin: budget,
              leverage,
            }),
          });
          const data = (await res.json()) as {
            ok?: boolean;
            txHash?: string;
            simOnly?: boolean;
          };
          if (data.ok && data.txHash) chainTx = data.txHash;
        } catch {
          // Fall through — still book Live venue locally with identical P&L rules.
        }
      }
      openPosition({
        marketId: market.id,
        symbol: market.symbol,
        side: long ? "long" : "short",
        entry: mark,
        leverage,
        margin: budget,
        strike: strike || mark,
        days,
        hardFloor,
        venue: tradeMode,
        chainTx,
      });
    } finally {
      window.setTimeout(() => setSubmitting(false), 350);
    }
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#0b0b0b] pt-[88px] font-[family-name:var(--font-inter)] text-white">
      <CloseReceiptToast />
      {/* Top bar */}
      <div className="shrink-0 border-b border-white/10 bg-[#101010]">
        <div className="flex w-full flex-wrap items-center gap-3 px-[clamp(32px,6vw,80px)] py-2.5">
          <button
            type="button"
            onClick={() => setMarketsOpen((o) => !o)}
            className="rounded-md border border-white/15 px-2.5 py-1.5 text-[11px] text-white/70 hover:border-white/30 hover:text-white"
            aria-expanded={marketsOpen}
            aria-controls="markets-rail"
          >
            {marketsOpen ? "Hide markets" : "Markets"}
          </button>
          <ModeToggle />
          <div className="flex min-w-0 flex-1 items-baseline gap-3">
            <h1 className="text-[18px] font-semibold tracking-tight">
              {market ? `${market.symbol}-PERP` : "PERP"}
            </h1>
            <span
              className={`text-[22px] font-semibold tabular-nums ${
                markUp ? "text-call" : "text-put"
              }`}
            >
              {mark > 0 ? formatUsd(mark, priceDigits) : "—"}
            </span>
            <span
              className={`rounded-md px-2 py-0.5 text-[12px] tabular-nums ${
                markUp ? "bg-call/15 text-call" : "bg-put/15 text-put"
              }`}
            >
              {markUp ? "+" : ""}
              {changePct.toFixed(2)}%
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[12px] text-white/50">
            {walletConnected && <PnlBadge value={unrealized} size="sm" />}
            <span className="hidden md:inline">
              Fund{" "}
              <span className="tabular-nums text-white/80">
                {market ? `${(market.funding * 100).toFixed(4)}%` : "—"}
              </span>
            </span>
            <span className="hidden lg:inline text-white/35">
              HL marks · {modeLabel} P&amp;L
            </span>
          </div>
        </div>
      </div>

      {/* Main desk: independent scroll rails; chart center does not scroll */}
      <div
        className={`grid min-h-0 flex-1 overflow-hidden ${
          marketsOpen
            ? "lg:grid-cols-[240px_minmax(0,1fr)_300px]"
            : "lg:grid-cols-[minmax(0,1fr)_300px]"
        }`}
      >
        {marketsOpen && (
          <aside
            id="markets-rail"
            className="flex min-h-0 flex-col overflow-hidden border-b border-white/10 lg:border-b-0 lg:border-r"
          >
            <div className="shrink-0 space-y-2 border-b border-white/10 p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[10px] uppercase tracking-[0.16em] text-white/40">
                  Markets · {marketsStatus === "live" ? filtered.length : "…"}
                </div>
                <button
                  type="button"
                  onClick={() => setMarketsOpen(false)}
                  className="rounded-md px-2 py-1 text-[11px] text-white/45 hover:bg-white/5 hover:text-white"
                  aria-label="Close markets panel"
                >
                  Close
                </button>
              </div>
              <label className="block">
                <span className="sr-only">Search markets</span>
                <input
                  type="search"
                  name="market-search"
                  placeholder="Search HYPE, BTC…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full rounded-lg border border-white/15 bg-[#0b0b0b] px-3 py-2 text-[13px] outline-none placeholder:text-white/30 focus-visible:border-white/40"
                />
              </label>
              <p className="text-[10px] text-white/35">
                Hyperliquid perps · Paper / Live
              </p>
            </div>
            <ul
              className="desk-scroll min-h-0 flex-1"
              data-lenis-prevent
            >
              {marketsStatus === "loading" && (
                <li className="px-3 py-4 text-[12px] text-white/40">
                  Loading markets…
                </li>
              )}
              {marketsStatus === "error" && (
                <li className="px-3 py-4 text-[12px] text-put">
                  Could not load Hyperliquid markets
                </li>
              )}
              {filtered.map((m) => {
                const active = market?.id === m.id;
                const up = m.changePct >= 0;
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(m)}
                      className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors ${
                        active ? "bg-white/10" : "hover:bg-white/5"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block text-[13px] font-semibold">
                          {m.symbol}
                        </span>
                        <span className="text-[10px] text-white/35">
                          {m.maxLeverage}x
                        </span>
                      </span>
                      <span className="text-right">
                        <span className="block text-[12px] tabular-nums text-white/85">
                          {formatUsd(
                            m.mark,
                            m.mark >= 1000 ? 0 : m.mark >= 10 ? 2 : 4,
                          )}
                        </span>
                        <span
                          className={`block text-[11px] tabular-nums ${
                            up ? "text-call" : "text-put"
                          }`}
                        >
                          {up ? "+" : ""}
                          {m.changePct.toFixed(2)}%
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        )}

        {/* Chart — fixed in pane, no internal page scroll */}
        <section className="flex min-h-0 min-w-0 flex-col border-b border-white/10 lg:border-b-0 lg:border-r">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-2">
            <div className="text-[11px] uppercase tracking-[0.14em] text-white/45">
              {market?.symbol ?? "—"}
              {pair ? ` · ${pair}` : ""} · 4h
            </div>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-white/70 hover:border-white/30 hover:text-white"
            >
              {playing ? "Pause" : "Play"}
            </button>
          </div>
          <div className="min-h-0 flex-1 bg-[#0b0b0b]">
            {pair ? (
              <CandleReplayCanvas
                candles={visible}
                className="h-full min-h-[240px] w-full"
              />
            ) : (
              <div className="flex h-full min-h-[240px] items-center justify-center text-[13px] text-white/45">
                Mark from Hyperliquid · no Binance tape for {market?.symbol}
              </div>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap gap-4 border-t border-white/10 px-4 py-2 text-[11px] text-white/40">
            <span>
              Tape{" "}
              <span className={tapeUp ? "text-call" : "text-put"}>
                {last ? formatUsd(last.close, priceDigits) : "—"}
              </span>
              {tapeStatus === "live" ? "" : " · fallback"}
            </span>
            <span>Floor {formatUsd(budget, 0)}</span>
            <span>
              {long ? "Long" : "Short"} · {leverage}x · ~
              {formatUsd(sizeNotional, 0)}
            </span>
            {at > 0 && (
              <span className="hidden sm:inline">
                Listed {new Date(at).toLocaleTimeString()}
              </span>
            )}
          </div>
        </section>

        {/* Order ticket — independent scroll */}
        <aside
          className="desk-scroll flex min-h-0 flex-col bg-[#101010]"
          data-lenis-prevent
        >
          <div className="grid shrink-0 grid-cols-2 gap-1 p-2">
            <button
              type="button"
              onClick={() => setSide("call")}
              className={`rounded-lg py-2.5 text-[13px] font-semibold transition-colors ${
                long
                  ? "bg-call text-[#0b0b0b]"
                  : "bg-white/5 text-white/60 hover:bg-white/10"
              }`}
            >
              Long
            </button>
            <button
              type="button"
              onClick={() => setSide("put")}
              className={`rounded-lg py-2.5 text-[13px] font-semibold transition-colors ${
                !long
                  ? "bg-put text-white"
                  : "bg-white/5 text-white/60 hover:bg-white/10"
              }`}
            >
              Short
            </button>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-1 px-2">
            {(["market", "limit"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setOrderType(t)}
                className={`rounded-md py-1.5 text-[12px] capitalize ${
                  orderType === t
                    ? "bg-white/10 text-white"
                    : "text-white/45 hover:text-white/70"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="space-y-4 px-3 py-4">
            <label className="block">
              <div className="mb-1.5 flex justify-between text-[11px] uppercase tracking-[0.14em] text-white/40">
                <span>Leverage</span>
                <span className="tabular-nums text-white/70">{leverage}x</span>
              </div>
              <input
                type="range"
                min={1}
                max={maxLev}
                step={1}
                value={leverage}
                onChange={(e) => setLeverage(Number(e.target.value))}
                className="w-full accent-call"
              />
            </label>

            <label className="block">
              <div className="mb-1.5 flex justify-between text-[11px] uppercase tracking-[0.14em] text-white/40">
                <span>Strike</span>
                <button
                  type="button"
                  className="text-white/60 hover:text-white"
                  onClick={() => setStrikeMode("atm")}
                >
                  ATM
                </button>
              </div>
              <input
                type="number"
                inputMode="decimal"
                value={strike}
                onChange={(e) => setStrike(Number(e.target.value))}
                className="w-full rounded-lg border border-white/15 bg-[#0b0b0b] px-3 py-2.5 text-[15px] tabular-nums outline-none focus-visible:border-white/40"
              />
            </label>

            <label className="block">
              <div className="mb-1.5 text-[11px] uppercase tracking-[0.14em] text-white/40">
                Margin / floor
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/35">
                  $
                </span>
                <input
                  type="number"
                  min={20}
                  inputMode="decimal"
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full rounded-lg border border-white/15 bg-[#0b0b0b] py-2.5 pl-7 pr-3 text-[15px] tabular-nums outline-none focus-visible:border-white/40"
                />
              </div>
            </label>

            <div>
              <div className="mb-1.5 text-[11px] uppercase tracking-[0.14em] text-white/40">
                Term
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TERM_PRESETS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDays(d)}
                    className={`rounded-md px-2.5 py-1.5 text-[12px] ${
                      days === d
                        ? "bg-white text-[#0b0b0b]"
                        : "bg-white/5 text-white/55 hover:bg-white/10"
                    }`}
                  >
                    {d}d
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 px-3 py-2.5">
              <span>
                <span className="block text-[13px]">Hard Floor</span>
                <span className="text-[11px] text-white/40">
                  Cap loss at margin
                </span>
              </span>
              <input
                type="checkbox"
                checked={hardFloor}
                onChange={(e) => setHardFloor(e.target.checked)}
                className="size-4 accent-call"
              />
            </label>
          </div>

          <dl className="mx-3 space-y-2 rounded-xl border border-white/10 bg-[#0b0b0b] p-3 text-[12px]">
            <Row label="Notional" value={formatUsd(sizeNotional, 0)} />
            <Row
              label="P&L scale"
              value={`${leverage}x on margin (move × lev)`}
            />
            <Row label="Max loss" value={formatUsd(budget, 0)} />
            <Row
              label="Auto close"
              value={`floor · +100% TP · ${days}d≈${days * 30}s`}
            />
            <Row
              label="Mode"
              value={live ? "Live · Elysium" : "Paper · sim"}
            />
          </dl>

          <div className="mt-auto space-y-2 border-t border-white/10 p-3">
            <button
              type="button"
              onClick={onSubmit}
              disabled={submitting || (!!walletConnected && !market)}
              className={`flex w-full items-center justify-center rounded-lg py-3 text-[14px] font-semibold disabled:opacity-60 ${
                long ? "bg-call text-[#0b0b0b]" : "bg-put text-white"
              }`}
            >
              {submitting
                ? live
                  ? "Sending Live…"
                  : "Filing…"
                : walletConnected
                  ? `${modeLabel} ${long ? "long" : "short"} ${market?.symbol ?? ""}`
                  : "Start trading"}
            </button>
            <p className="text-[10px] leading-relaxed text-white/35">
              {live
                ? "Live = Elysium mainnet book. Same leverage P&L, hard floor, +100% TP, and term auto-close as Paper. On-chain when RPC/contracts are up; otherwise local Live book."
                : "Paper = local sim. Same rules as Live. Marks & tape from Hyperliquid — no mainnet risk."}
            </p>
          </div>
        </aside>
      </div>

      {/* Bottom: positions + activity — independent scroll each */}
      <div className="grid min-h-0 shrink-0 grid-rows-[minmax(200px,30vh)] overflow-hidden border-t border-white/10 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
        <DeskPanel className="flex min-h-0 flex-col overflow-hidden rounded-none border-0 lg:border-r lg:border-white/10">
          <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
            <div>
              <h2 className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
                {modeLabel} positions
              </h2>
              <p className="mt-0.5 text-[11px] text-white/35">
                {walletConnected
                  ? `${openBook.length} open · auto P&L · floor · TP · term`
                  : "Connect to see your book"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {walletConnected && <PnlBadge value={unrealized} size="sm" />}
              <Link
                href="/positions"
                className="text-[12px] text-white/55 underline-offset-2 hover:text-white hover:underline"
              >
                Full book
              </Link>
            </div>
          </header>
          <div className="desk-scroll min-h-0 flex-1" data-lenis-prevent>
            <PositionsTable
              positions={walletConnected ? positions : []}
              compact
              emptyHint={`${modeLabel} long or short above — it shows here.`}
            />
          </div>
        </DeskPanel>
        <DeskPanel className="flex min-h-0 flex-col overflow-hidden rounded-none border-0">
          <TradeActivity symbolFilter={market?.symbol} dense />
        </DeskPanel>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-white/40">{label}</dt>
      <dd className="tabular-nums text-white/90">{value}</dd>
    </div>
  );
}
