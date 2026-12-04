"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const HEADLINE = "Start trading synthetic options on Elysium";

const STEPS = [
  { label: "ORACLE", x: "10%", y: "20%" },
  { label: "FLOOR", x: "32%", y: "58%" },
  { label: "DELTA", x: "58%", y: "24%" },
  { label: "SETTLE", x: "80%", y: "60%" },
] as const;

/**
 * Centered CTA — typed headline, spaced path, Open terminal.
 */
export function BuildOnSection() {
  const typed = useTypeLine(HEADLINE);

  return (
    <section
      data-nav-surface="light"
      className="relative overflow-hidden bg-white text-[#0052cc]"
    >
      <div className="section-pad relative mx-auto flex min-h-[72vh] w-full max-w-[920px] flex-col items-center text-center">
        <p
          data-aos="fade-up"
          className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#0052cc]/70"
        >
          · Let&apos;s trade
        </p>

        <h2
          data-aos="fade-up"
          data-aos-delay="40"
          className="mt-5 max-w-[18ch] min-h-[3.2em] font-semibold tracking-[-0.03em]"
          style={{ fontSize: "clamp(2rem, 4.8vw, 3.5rem)", lineHeight: 1.12 }}
          aria-label={HEADLINE}
        >
          {typed}
          <span className="type-caret type-caret--brand" aria-hidden />
        </h2>

        <p
          data-aos="fade-up"
          data-aos-delay="80"
          className="mt-5 max-w-[40ch] text-[15px] leading-relaxed text-[#0052cc]/75"
        >
          Long or short any listed crypto with a named floor — same terminal
          grammar as a perp desk, capped max loss.
        </p>

        <Link
          href="/terminal"
          className="cta-btn cta-btn--brand mt-8"
          data-aos="zoom-in"
          data-aos-delay="120"
        >
          <span className="cta-btn__label">Open terminal</span>
          <span className="cta-btn__icon border-white/25" aria-hidden>
            <ArrowUpRight />
          </span>
        </Link>

        <div
          data-aos="fade-up"
          data-aos-delay="160"
          className="relative mt-14 hidden h-[200px] w-full max-w-[720px] sm:block"
          aria-hidden
        >
          <svg
            viewBox="0 0 1000 240"
            className="absolute inset-0 h-full w-full"
            preserveAspectRatio="xMidYMid meet"
          >
            <path
              d="M40 60 H280 Q320 60 320 100 V150 Q320 190 360 190 H640 Q680 190 680 150 V80 Q680 40 720 40 H960"
              fill="none"
              stroke="#8eb6ff"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M80 170 H260 Q300 170 300 200 V220 Q300 235 340 235 H740 Q780 235 780 200 V130 Q780 100 820 100 H940"
              fill="none"
              stroke="#b7d0ff"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          {STEPS.map((step, i) => (
            <span
              key={step.label}
              data-aos="zoom-in"
              data-aos-delay={String(220 + i * 90)}
              className="absolute -translate-x-1/2 rounded-md bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0052cc] shadow-[0_6px_20px_rgba(0,82,204,0.12)]"
              style={{ left: step.x, top: step.y }}
            >
              {step.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function useTypeLine(text: string) {
  const [out, setOut] = useState("");

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setOut(text);
      return;
    }
    let i = 0;
    let timer = 0;
    setOut("");
    const tick = () => {
      i += 1;
      setOut(text.slice(0, i));
      if (i < text.length) {
        timer = window.setTimeout(tick, 28 + (i % 5 === 0 ? 40 : 0));
      }
    };
    timer = window.setTimeout(tick, 350);
    return () => window.clearTimeout(timer);
  }, [text]);

  return out;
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
