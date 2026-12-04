"use client";

import Link from "next/link";
import { CandleReplayCanvas } from "@/components/charts/CandleReplayCanvas";
import { useBtcCandleReplay } from "@/hooks/useBtcCandleReplay";
import { formatUsd } from "@/lib/markets";

const CARDS = [
  {
    id: "tape",
    tag: "MARKETS",
    title: "BTC tape",
    body: "Last-month BTCUSDT 4h candles replay on the panel — structure you can read before you name a floor.",
    chart: true,
  },
  {
    id: "floor",
    tag: "RISK",
    title: "Named floor",
    body: "Budget is max loss. The engine enforces the floor — not a resting stop anyone can hunt.",
    chart: false,
  },
  {
    id: "delta",
    tag: "ENGINE",
    title: "Delta engine",
    body: "Perp exposure resizes when it drifts — grows when you’re right, melts when you’re wrong.",
    chart: false,
  },
  {
    id: "elysium",
    tag: "CHAIN",
    title: "On Elysium",
    body: "Opens, resizes, and closes settle on Elysium so anyone can check the log.",
    chart: false,
  },
] as const;

/**
 * Cantor8-style Institutional Stack: horizontal blue cards + BTC chart in first card.
 */
export function ProductStack() {
  const { visible, last, up, status } = useBtcCandleReplay(28);

  return (
    <section
      id="stack"
      data-nav-surface="dark"
      className="overflow-hidden bg-[#0b0b0b] text-white"
    >
      <div className="section-pad mx-auto w-full max-w-[1280px] !pb-0">
        <h2
          data-aos="fade-up"
          className="max-w-[12ch] font-semibold tracking-[-0.03em]"
          style={{ fontSize: "clamp(2.4rem, 6vw, 4.5rem)", lineHeight: 1.05 }}
        >
          Trading stack
        </h2>
      </div>

      <div
        className="mt-10 flex gap-5 overflow-x-auto px-[clamp(32px,6vw,80px)] pb-[clamp(64px,10vw,96px)] [scrollbar-width:thin]"
        style={{ scrollSnapType: "x mandatory" }}
      >
        {CARDS.map((card, i) => (
          <article
            key={card.id}
            data-aos="zoom-in"
            data-aos-delay={String(i * 140)}
            data-aos-duration="700"
            className="relative flex min-h-[420px] w-[min(78vw,320px)] shrink-0 flex-col overflow-hidden rounded-2xl bg-[#0052cc] p-6 text-white shadow-[0_20px_56px_rgba(0,0,0,0.45)] sm:min-h-[480px] sm:w-[300px] sm:p-7"
            style={{ scrollSnapAlign: "start" }}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-md bg-black/25 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white/90">
                {card.tag}
              </span>
              <Link
                href="/terminal"
                className="inline-flex size-9 items-center justify-center rounded-md bg-white text-[#0052cc]"
                aria-label={`Open ${card.title}`}
              >
                <ArrowUpRight />
              </Link>
            </div>

            <div className="relative mt-5 min-h-0 flex-1 overflow-hidden rounded-xl bg-[#003d99]/35">
              {card.chart ? (
                <div className="flex h-full min-h-[200px] flex-col">
                  <div className="flex items-baseline justify-between gap-2 px-3 pt-3">
                    <span className="text-[11px] uppercase tracking-[0.14em] text-white/70">
                      BTCUSDT
                    </span>
                    <span
                      className={`text-[13px] font-semibold tabular-nums ${
                        up ? "text-[#9dffc8]" : "text-[#ffb4b4]"
                      }`}
                    >
                      {status === "loading"
                        ? "…"
                        : formatUsd(last?.close ?? 0, 0)}
                    </span>
                  </div>
                  <CandleReplayCanvas
                    candles={visible}
                    className="min-h-[180px] flex-1"
                  />
                </div>
              ) : (
                <StackArt kind={card.id} />
              )}
            </div>

            <div className="mt-5">
              <h3 className="text-[22px] font-semibold tracking-[-0.02em]">
                {card.title}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-white/80">
                {card.body}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function StackArt({ kind }: { kind: string }) {
  return (
    <svg
      viewBox="0 0 280 220"
      className="h-full w-full opacity-90"
      aria-hidden
    >
      <defs>
        <linearGradient id={`g-${kind}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7eb6ff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      {kind === "floor" && (
        <>
          <path
            d="M40 160 H240 M40 160 V60 M240 160 V90"
            stroke={`url(#g-${kind})`}
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M40 120 H180"
            stroke="#fff"
            strokeWidth="2"
            strokeDasharray="6 6"
            opacity="0.7"
          />
          <circle cx="180" cy="120" r="5" fill="#fff" />
        </>
      )}
      {kind === "delta" && (
        <>
          <path
            d="M30 170 C70 40, 110 200, 150 80 S230 40, 260 110"
            stroke={`url(#g-${kind})`}
            strokeWidth="2.5"
            fill="none"
          />
          <circle cx="150" cy="80" r="6" fill="#fff" />
        </>
      )}
      {kind === "elysium" && (
        <>
          {[0, 1, 2, 3, 4].map((r) =>
            [0, 1, 2, 3, 4].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={48 + c * 38}
                y={40 + r * 32}
                width="18"
                height="18"
                rx="3"
                fill="#fff"
                opacity={0.25 + ((r + c) % 3) * 0.2}
              />
            )),
          )}
        </>
      )}
    </svg>
  );
}

function ArrowUpRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
