"use client";

import { useId, useState } from "react";

const FAQS = [
  {
    q: "What is a perpetual?",
    a: "A perpetual futures contract tracks an asset with no expiry. You trade mark price with collateral. Funding nudges the perp toward spot by paying longs or shorts over time.",
  },
  {
    q: "How does a long work on xperp?",
    a: "Going long is buying synthetic exposure. If the mark rises, the position gains; if it falls, it loses. On xperp a call holds positive delta that grows when you are right.",
  },
  {
    q: "Why name a floor instead of using leverage?",
    a: "Your budget buys option-like units and sets the close threshold. Uncapped perp P&L can keep falling — the floor cuts loss at −budget, enforced by the engine, not a public stop.",
  },
  {
    q: "What settles on Elysium?",
    a: "Opens, resizes, and closes are anchored on Elysium so anyone can check the log. The tape you see on the homepage is illustrative until contracts ship.",
  },
  {
    q: "Is the BTC chart live market data?",
    a: "Yes — the tape replays real BTCUSDT 4h candles from the last month. Quotes in the terminal remain labeled illustrative until the engine is live.",
  },
] as const;

/**
 * FAQ accordion — smooth card open, replaces the old research lab teach-panel.
 */
export function ResearchFaq() {
  const [open, setOpen] = useState(0);
  const baseId = useId();

  return (
    <section
      id="research"
      data-nav-surface="light"
      className="scroll-mt-[88px] bg-white font-[family-name:var(--font-inter)] text-[#0052cc]"
    >
      <div className="section-pad mx-auto w-full max-w-[880px]">
        <div data-aos="fade-up" className="text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#0052cc]/60">
            Research
          </p>
          <h2
            className="mt-3 font-semibold tracking-[-0.03em]"
            style={{
              fontSize: "clamp(2.4rem, 5.5vw, 4rem)",
              lineHeight: 1.05,
            }}
          >
            FAQ
          </h2>
          <p className="mx-auto mt-4 max-w-[42ch] text-[15px] leading-relaxed text-[#0052cc]/70">
            Straight answers on perps, floors, and how xperp caps risk before
            you open the terminal.
          </p>
        </div>

        <ul className="mt-12 space-y-3">
          {FAQS.map((item, i) => {
            const isOpen = open === i;
            const panelId = `${baseId}-panel-${i}`;
            const btnId = `${baseId}-btn-${i}`;
            return (
              <li
                key={item.q}
                data-aos="fade-up"
                data-aos-delay={String(i * 60)}
                className={`soft-shadow-light overflow-hidden rounded-2xl border border-[#0052cc]/12 bg-[#f4f7fb] transition-[box-shadow,border-color] duration-300 ${
                  isOpen ? "border-[#0052cc]/25 shadow-[0_16px_48px_rgba(0,82,204,0.12)]" : ""
                }`}
              >
                <h3>
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
                  >
                    <span className="text-[16px] font-semibold tracking-[-0.01em] sm:text-[17px]">
                      {item.q}
                    </span>
                    <span
                      className={`flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#0052cc] shadow-[0_4px_14px_rgba(0,82,204,0.1)] transition-transform duration-300 ease-[var(--ease-out)] ${
                        isOpen ? "rotate-45" : ""
                      }`}
                      aria-hidden
                    >
                      +
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  className="grid transition-[grid-template-rows] duration-350 ease-[var(--ease-out)]"
                  style={{
                    gridTemplateRows: isOpen ? "1fr" : "0fr",
                  }}
                >
                  <div className="min-h-0 overflow-hidden">
                    <p className="px-5 pb-5 text-[15px] leading-relaxed text-[#0052cc]/75 sm:px-6">
                      {item.a}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
