"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatUsd } from "@/lib/markets";

type LabTab = "perp" | "long" | "floor";

const TABS: { id: LabTab; label: string }[] = [
  { id: "perp", label: "What is a perp" },
  { id: "long", label: "How a long works" },
  { id: "floor", label: "Why a floor" },
];

/**
 * Cantor8-style research desk — Inter, rounded panels, AOS reveals.
 */
export function PerpResearchLab() {
  const [tab, setTab] = useState<LabTab>("perp");
  const [mark, setMark] = useState(40);
  const entry = 40;
  const budget = 150;
  const units = 80;

  const pnl = (mark - entry) * units;
  const floored = pnl <= -budget;
  const shownPnl = floored ? -budget : pnl;

  const path = useMemo(() => {
    const points = [];
    for (let i = 0; i <= 24; i++) {
      const price = 28 + i * 1.1;
      const raw = (price - entry) * units;
      points.push({
        price,
        pnl: Math.max(raw, -budget),
        uncapped: raw,
      });
    }
    return points;
  }, [budget, entry, units]);

  return (
    <section
      id="research"
      data-nav-surface="light"
      className="scroll-mt-[80px] bg-white font-[family-name:var(--font-inter)] text-[#0052cc]"
    >
      <div className="section-pad mx-auto w-full max-w-[1280px]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div data-aos="fade-up" className="max-w-[16ch]">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#0052cc]/60">
              Research
            </p>
            <h2
              className="mt-3 font-semibold tracking-[-0.03em]"
              style={{
                fontSize: "clamp(2.4rem, 5.5vw, 4.2rem)",
                lineHeight: 1.05,
              }}
            >
              Open the research
            </h2>
          </div>
          <p
            data-aos="fade-up"
            data-aos-delay="60"
            className="max-w-[42ch] text-[15px] leading-relaxed text-[#0052cc]/70"
          >
            Learn perps and longs inside the product — then open with a named
            floor. Same idea as desks that teach before they trade.
          </p>
        </div>

        <div
          data-aos="fade-up"
          data-aos-delay="80"
          className="mt-10 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Research topics"
        >
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-200 ${
                  active
                    ? "bg-[#0052cc] text-white"
                    : "bg-[#e8f0ff] text-[#0052cc] hover:bg-[#d6e6ff]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.05fr] lg:items-stretch">
          <div
            data-aos="fade-up"
            className="soft-shadow-light flex flex-col rounded-2xl border border-[#0052cc]/12 bg-[#f4f7fb] p-6 sm:p-8"
          >
            {tab === "perp" && (
              <LabCopy
                title="Perpetual = ongoing synthetic exposure"
                body="A perpetual futures contract tracks an asset with no expiry. You trade mark price with collateral. Funding nudges the perp toward spot by paying longs or shorts over time."
                points={[
                  ["Mark / oracle", "Price the venue uses for P&L and liquidations."],
                  ["Funding", "Transfer between longs and shorts when the perp trades rich or cheap to spot."],
                  ["Leverage", "Amplifies P&L. xperp sizes a delta and caps loss with your budget instead."],
                ]}
              />
            )}
            {tab === "long" && (
              <LabCopy
                title="Long = you want the mark higher"
                body="Going long on a perp is buying synthetic exposure. If the mark rises, the position gains; if it falls, it loses. You do not hold the coin — you hold a claim on its move."
                points={[
                  ["Up · call", "Conviction the asset rises; engine holds positive delta."],
                  ["Down · put", "Mirror: negative delta for a fall."],
                  ["Wick risk", "A resting stop is public. A floor is a private budget the engine enforces."],
                ]}
              />
            )}
            {tab === "floor" && (
              <LabCopy
                title="Floor = the most you can lose"
                body="Your budget buys option-like units and sets the close threshold. Move the mark: uncapped perp P&L can keep falling — the floor cuts it at −budget."
                points={[
                  [
                    "Lab setup",
                    `Entry ${formatUsd(entry, 0)} · ${units} units · budget ${formatUsd(budget, 0)}.`,
                  ],
                  ["Teaching model", "Not a live engine quote — a model of the close rule."],
                ]}
              />
            )}

            <div className="mt-auto pt-8">
              <Link href="/terminal" className="cta-btn cta-btn--brand">
                <span className="cta-btn__label">Open the terminal</span>
                <span className="cta-btn__icon border-white/25" aria-hidden>
                  <ArrowUpRight />
                </span>
              </Link>
            </div>
          </div>

          <div
            data-aos="fade-up"
            data-aos-delay="100"
            className="soft-shadow flex flex-col overflow-hidden rounded-2xl border border-[#0052cc]/12 bg-[#0b0b0b] p-6 text-white sm:p-8"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-[11px] uppercase tracking-[0.16em] text-white/45">
                  Long P&amp;L lab · illustrative
                </div>
                <div
                  className={`mt-2 text-[28px] font-semibold tabular-nums leading-none tracking-tight ${
                    shownPnl >= 0 ? "text-call" : "text-put"
                  }`}
                >
                  {shownPnl >= 0 ? "+" : ""}
                  {formatUsd(shownPnl)}
                </div>
                <div className="mt-2 text-[12px] text-white/45">
                  {floored ? "Floor hit — engine would close" : "Still open"}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] uppercase tracking-[0.14em] text-white/45">
                  Mark
                </div>
                <div className="mt-1 text-[22px] font-semibold tabular-nums text-white">
                  {formatUsd(mark, 0)}
                </div>
              </div>
            </div>

            <label className="mt-8 block">
              <div className="mb-3 text-[11px] uppercase tracking-[0.16em] text-white/45">
                Drag the mark
              </div>
              <input
                type="range"
                min={28}
                max={55}
                step={0.5}
                value={mark}
                onChange={(e) => setMark(Number(e.target.value))}
                className="w-full accent-[#2ec48e]"
                aria-valuemin={28}
                aria-valuemax={55}
                aria-valuenow={mark}
              />
            </label>

            <div className="mt-6 h-[220px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={path} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="lab-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2ec48e" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#2ec48e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="price" hide />
                  <YAxis hide domain={[-budget * 1.2, "auto"]} />
                  <Tooltip
                    contentStyle={{
                      background: "#121212",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: 8,
                      fontSize: 12,
                      color: "#fff",
                      fontFamily: "var(--font-inter), ui-sans-serif, system-ui",
                    }}
                    formatter={(value, name) => [
                      formatUsd(Number(value)),
                      name === "pnl" ? "Floored P&L" : "Uncapped",
                    ]}
                    labelFormatter={(label) => `Mark ${formatUsd(Number(label), 0)}`}
                  />
                  <ReferenceLine
                    y={-budget}
                    stroke="rgba(255,255,255,0.35)"
                    strokeDasharray="4 4"
                  />
                  <ReferenceLine x={mark} stroke="rgba(255,255,255,0.5)" />
                  <Area
                    type="monotone"
                    dataKey="uncapped"
                    stroke="rgba(255,255,255,0.22)"
                    fill="transparent"
                    strokeWidth={1}
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="pnl"
                    stroke="#2ec48e"
                    fill="url(#lab-fill)"
                    strokeWidth={1.75}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-white/40">
              Dashed line = −budget floor. Faint line = uncapped perp P&amp;L.
              Solid line = what xperp keeps after the floor rule.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function LabCopy({
  title,
  body,
  points,
}: {
  title: string;
  body: string;
  points: [string, string][];
}) {
  return (
    <div>
      <h3
        className="font-semibold tracking-[-0.02em]"
        style={{ fontSize: "clamp(1.35rem, 2.4vw, 1.75rem)", lineHeight: 1.2 }}
      >
        {title}
      </h3>
      <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-[#0052cc]/75">
        {body}
      </p>
      <ul className="mt-6 space-y-0">
        {points.map(([label, text]) => (
          <li
            key={label}
            className="border-t border-[#0052cc]/12 py-4 text-[14px] leading-relaxed text-[#0052cc]/80"
          >
            <strong className="font-semibold text-[#0052cc]">{label}</strong>
            {" — "}
            {text}
          </li>
        ))}
      </ul>
    </div>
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
