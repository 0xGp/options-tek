"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HeroOrb } from "@/components/landing/HeroOrb";

const LINE_1 = "Synthetic";
const LINE_2 = "options";

/**
 * Canton-structure hero for xperp:
 * headline top-left (typed) · centered network orb · CTA under the orb.
 */
export function Hero() {
  const { line1, line2, done, showCaret } = useTypeLines(LINE_1, LINE_2);

  return (
    <section className="relative flex min-h-[100dvh] flex-col overflow-hidden bg-[#0052cc] text-white">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <HeroOrb />
      </div>

      <div className="relative z-[1] px-[clamp(32px,6vw,80px)] pt-[108px]">
        <h1
          className="font-semibold tracking-[-0.03em]"
          style={{
            fontSize: "clamp(2.6rem, 5.4vw, 4.5rem)",
            lineHeight: 1.05,
          }}
          aria-label="Synthetic options"
        >
          <span className="block">
            {line1}
            {showCaret && line1.length < LINE_1.length ? <Caret /> : null}
          </span>
          <span className="block min-h-[1.05em]">
            {line2}
            {showCaret && line1.length >= LINE_1.length ? <Caret /> : null}
          </span>
        </h1>
      </div>

      <div className="relative z-[1] mt-auto flex min-h-[72px] w-full items-end justify-between gap-8 px-[clamp(32px,6vw,80px)] pb-0">
        <p className="pb-4 text-[clamp(1.25rem,2.4vw,1.75rem)] font-medium tracking-[-0.02em] text-white/85">
          on Elysium
        </p>

        <div
          className={`absolute bottom-4 left-1/2 flex flex-col items-center transition-[opacity,transform] duration-500 ease-[var(--ease-out)] ${
            done
              ? "translate-x-[-50%] translate-y-0 opacity-100"
              : "pointer-events-none translate-x-[-50%] translate-y-2 opacity-0"
          }`}
        >
          <Link href="/terminal" className="cta-btn cta-btn--light">
            <span className="cta-btn__label">Open terminal</span>
            <span className="cta-btn__icon" aria-hidden>
              <ArrowUpRight />
            </span>
          </Link>
        </div>

        <a
          href="#scroll-demo"
          className="pb-4 text-[11px] font-medium uppercase tracking-[0.18em] text-white/80"
        >
          Scroll down
        </a>
      </div>
    </section>
  );
}

function Caret() {
  return <span className="type-caret" aria-hidden />;
}

function useTypeLines(first: string, second: string) {
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [done, setDone] = useState(false);
  const [showCaret, setShowCaret] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setLine1(first);
      setLine2(second);
      setDone(true);
      setShowCaret(false);
      return;
    }

    let cancelled = false;
    const timers: number[] = [];
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        timers.push(window.setTimeout(resolve, ms));
      });

    const typeInto = async (
      text: string,
      set: (value: string) => void,
      msPerChar: number,
    ) => {
      for (let i = 1; i <= text.length; i++) {
        if (cancelled) return;
        set(text.slice(0, i));
        const ch = text[i - 1];
        const pause =
          ch === " " ? msPerChar * 1.6 : msPerChar + (i % 3 === 0 ? 18 : 0);
        await wait(pause);
      }
    };

    (async () => {
      setLine1("");
      setLine2("");
      setDone(false);
      setShowCaret(true);

      await wait(480);
      await typeInto(first, setLine1, 52);
      if (cancelled) return;
      await wait(320);
      await typeInto(second, setLine2, 58);
      if (cancelled) return;
      setDone(true);
      await wait(900);
      if (!cancelled) setShowCaret(false);
    })();

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [first, second]);

  return { line1, line2, done, showCaret };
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
