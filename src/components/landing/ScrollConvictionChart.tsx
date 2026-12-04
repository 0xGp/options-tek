"use client";

import { CandleReplayCanvas } from "@/components/charts/CandleReplayCanvas";
import { useBtcCandleReplay } from "@/hooks/useBtcCandleReplay";
import { formatUsd } from "@/lib/markets";

/**
 * Centered capped-risk tape — same blue/white system as hero + stack.
 */
export function ScrollConvictionChart() {
  const {
    visible,
    last,
    change,
    changePct,
    up,
    playing,
    setPlaying,
    status,
    rangeLabel,
  } = useBtcCandleReplay(36);

  const meta = cleanRange(rangeLabel);

  return (
    <section
      id="scroll-demo"
      data-nav-surface="brand"
      className="relative bg-[#0052cc] font-[family-name:var(--font-inter)] text-white"
    >
      <div className="section-pad mx-auto flex w-full max-w-[1100px] flex-col items-center">
        <div data-aos="fade-up" className="mx-auto max-w-[42rem] text-center">
          <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-white/70">
            BTCUSDT · 4h · {meta}
          </p>
          <h2 className="mt-5 font-semibold tracking-[-0.04em]">
            <span
              className="tape-title relative inline-block"
              style={{
                fontSize: "clamp(3.2rem, 9vw, 6.5rem)",
                lineHeight: 1.02,
              }}
            >
              Live tape
              <span className="tape-underline" aria-hidden />
            </span>
            <span
              className="mt-2 block font-semibold tracking-[-0.03em] text-white/90"
              style={{
                fontSize: "clamp(1.85rem, 4.2vw, 2.75rem)",
                lineHeight: 1.15,
              }}
            >
              capped risk
            </span>
          </h2>
          <p className="mx-auto mt-7 max-w-[40ch] text-[17px] leading-relaxed text-white/85 sm:text-[18px]">
            Real BTC candles from the last month, replayed like a terminal tape —
            your floor still caps loss when you open.
          </p>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            disabled={status === "loading"}
            className="mt-7 inline-flex min-h-10 items-center justify-center rounded-xl bg-white px-5 text-[13px] font-semibold text-[#0052cc] shadow-[0_12px_32px_rgba(0,0,0,0.18)] transition-transform duration-150 ease-[var(--ease-out)] hover:bg-white active:scale-[0.97] disabled:opacity-40"
          >
            {status === "loading"
              ? "Loading BTC…"
              : playing
                ? "Pause replay"
                : "Resume replay"}
          </button>
        </div>

        <div
          data-aos="fade-up"
          data-aos-delay="100"
          className="soft-shadow mt-12 w-full overflow-hidden rounded-2xl border border-white/20 bg-white text-[#0b0b0b]"
        >
          <div className="panel-pad flex flex-wrap items-center justify-between gap-4 border-b border-[#0052cc]/10">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
              <span className="rounded-lg bg-[#0052cc] px-2.5 py-1 text-[11px] font-semibold tracking-[0.08em] text-white">
                BTC
              </span>
              <span
                className={`text-[30px] font-semibold tabular-nums leading-none tracking-tight ${
                  up ? "text-[#1f8a4c]" : "text-[#d14343]"
                }`}
              >
                {formatUsd(last?.close ?? 0, 0)}
              </span>
              <span
                className={`rounded-lg px-2.5 py-1 text-[13px] tabular-nums ${
                  up
                    ? "bg-[#1f8a4c]/12 text-[#1f8a4c]"
                    : "bg-[#d14343]/12 text-[#d14343]"
                }`}
              >
                {up ? "+" : ""}
                {formatUsd(change, 0)} ({up ? "+" : ""}
                {changePct.toFixed(2)}%)
              </span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full bg-[#f4f7fb] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#0052cc]/75">
              <span
                className={`size-1.5 rounded-full ${
                  status === "live" && playing ? "bg-[#1f8a4c]" : "bg-[#0052cc]/35"
                }`}
              />
              {status === "loading"
                ? "Loading"
                : status === "live"
                  ? playing
                    ? "Replay on"
                    : "Paused"
                  : "Fallback"}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 bg-[#f4f7fb] p-4 sm:grid-cols-5 sm:gap-3 sm:p-5">
            <OhlcStat label="Open" value={formatUsd(last?.open ?? 0, 0)} />
            <OhlcStat label="High" value={formatUsd(last?.high ?? 0, 0)} />
            <OhlcStat label="Low" value={formatUsd(last?.low ?? 0, 0)} />
            <OhlcStat
              label="Close"
              value={formatUsd(last?.close ?? 0, 0)}
              tone={last && last.close >= last.open ? "up" : "down"}
            />
            <OhlcStat
              label="Vol"
              value={formatVol(last?.volume ?? 0)}
              className="col-span-2 sm:col-span-1"
            />
          </div>

          <div className="bg-[#0b0b0b] p-3 sm:p-4">
            <div className="overflow-hidden rounded-xl border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <CandleReplayCanvas
                candles={visible}
                className="h-[min(48vh,400px)] w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Avoid duplicated “4h BTC” in the eyebrow. */
function cleanRange(label: string) {
  return label
    .replace(/\s*·\s*4h BTC/i, "")
    .replace(/^Last 30 days$/i, "Last 30 days")
    .trim();
}

function formatVol(n: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(n);
}

function OhlcStat({
  label,
  value,
  tone,
  className = "",
}: {
  label: string;
  value: string;
  tone?: "up" | "down";
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-[#0052cc]/10 bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(0,82,204,0.08)] ${className}`}
    >
      <div className="text-[10px] uppercase tracking-[0.16em] text-[#0052cc]/45">
        {label}
      </div>
      <div
        className={`mt-1.5 text-[14px] font-semibold tabular-nums ${
          tone === "up"
            ? "text-[#1f8a4c]"
            : tone === "down"
              ? "text-[#d14343]"
              : "text-[#0b0b0b]"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
