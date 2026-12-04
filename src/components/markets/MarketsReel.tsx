"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { MARKETS, formatUsd } from "@/lib/markets";
import { getResearch } from "@/lib/marketResearch";
import { useTradeStore } from "@/store/tradeStore";
import { MarketChart } from "@/components/markets/MarketChart";
import {
  MagnifierIcon,
  ResearchMagnifier,
} from "@/components/markets/ResearchMagnifier";

export function MarketsReel() {
  const setMarketId = useTradeStore((s) => s.setMarketId);
  const slides = useMemo(() => MARKETS.slice(0, 6), []);
  const [idx, setIdx] = useState(0);
  const [researchId, setResearchId] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const yRef = useRef(0);
  const targetRef = useRef(0);
  const idxRef = useRef(0);
  const wheelPause = useRef(0);
  const rafRef = useRef(0);

  const openResearch = useCallback((id: string) => setResearchId(id), []);
  const closeResearch = useCallback(() => setResearchId(null), []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const pitch = () => window.innerHeight * 0.85;

    const setIndex = (next: number) => {
      const clamped = ((next % slides.length) + slides.length) % slides.length;
      idxRef.current = clamped;
      setIdx(clamped);
      targetRef.current = -clamped * pitch();
    };

    const onWheel = (e: WheelEvent) => {
      if (researchId) return;
      if ((e.target as HTMLElement | null)?.closest?.("[data-no-drag]")) return;

      const atStart = idxRef.current === 0;
      const atEnd = idxRef.current === slides.length - 1;
      if ((atStart && e.deltaY < 0) || (atEnd && e.deltaY > 0)) return;

      e.preventDefault();
      wheelPause.current = performance.now();
      yRef.current -= Math.max(-180, Math.min(180, e.deltaY));
      const nearest = Math.round(-yRef.current / pitch());
      if (nearest !== idxRef.current) setIndex(nearest);
    };

    const tick = () => {
      const now = performance.now();
      if (now - wheelPause.current > 100) {
        const dy = targetRef.current - yRef.current;
        if (Math.abs(dy) < 0.5) yRef.current = targetRef.current;
        else yRef.current += dy * 0.12;
      }
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(0, ${
          yRef.current + window.innerHeight * 0.075
        }px, 0)`;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    section.addEventListener("wheel", onWheel, { passive: false });
    rafRef.current = requestAnimationFrame(tick);
    setIndex(0);

    return () => {
      section.removeEventListener("wheel", onWheel);
      cancelAnimationFrame(rafRef.current);
    };
  }, [slides.length, researchId]);

  const activeMarket = slides.find((m) => m.id === researchId) ?? null;

  return (
    <>
      <section
        ref={sectionRef}
        data-markets-reel
        data-nav-surface="dark"
        className="relative z-0 h-[100dvh] overflow-hidden border-t border-white/10 bg-terminal text-paper"
      >
        <div className="page-shell-wide pointer-events-none absolute inset-x-0 top-24 z-20">
          <p className="text-[12px] uppercase tracking-[0.24em] text-white/40">
            Markets
          </p>
          <h2
            className="mt-3 max-w-[14ch] font-light"
            style={{
              fontSize: "clamp(2rem, 5vw, 3.4rem)",
              lineHeight: 1.1,
            }}
          >
            Pick a ticker. Magnify the thesis.
          </h2>
        </div>

        <div
          ref={trackRef}
          className="absolute inset-x-0 top-0 will-change-transform"
        >
          {slides.map((market, i) => {
            const active = i === idx;
            const research = getResearch(market);
            return (
              <article
                key={market.id}
                className="relative mx-auto flex h-[80dvh] w-full max-w-[1280px] items-end px-5 pb-14"
              >
                <div
                  className={`glass-panel w-full p-6 transition-[opacity,filter,transform] duration-700 ease-glide sm:p-8 ${
                    active
                      ? "opacity-100 blur-0 translate-y-0"
                      : "opacity-35 blur-[2px] translate-y-4"
                  }`}
                >
                  <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
                    <div>
                      <div className="text-[12px] uppercase tracking-[0.2em] text-white/40">
                        {market.category}
                      </div>
                      <h3
                        className="mt-3 font-normal"
                        style={{
                          fontSize: "clamp(2.5rem, 8vw, 5rem)",
                          lineHeight: 0.95,
                          letterSpacing: "-0.03em",
                        }}
                      >
                        {market.symbol}
                      </h3>
                      <p className="mt-3 text-[16px] text-white/50">
                        {market.name}
                      </p>
                      <p className="mt-5 max-w-[42ch] text-[14px] leading-[1.5] text-white/70">
                        {research.thesis}
                      </p>

                      <div className="mt-8 flex flex-wrap gap-3">
                        <Link
                          href="/terminal"
                          onClick={() => setMarketId(market.id)}
                          className="inline-flex rounded-[75px] border border-white/30 px-[28px] py-[11px] text-[15px] transition-[letter-spacing] duration-700 ease-glide hover:tracking-[0.04em]"
                        >
                          Trade {market.symbol}
                        </Link>
                        <button
                          type="button"
                          data-no-drag
                          onClick={() => openResearch(market.id)}
                          className="inline-flex items-center gap-2 rounded-[75px] border border-white/20 px-[22px] py-[11px] text-[15px] text-white/80 transition-[letter-spacing,border-color] duration-700 ease-glide hover:border-white/50 hover:tracking-[0.04em]"
                        >
                          <MagnifierIcon />
                          Research
                        </button>
                      </div>
                    </div>

                    <div className="border border-white/10 bg-black/25 p-4">
                      <div className="mb-2 flex items-baseline justify-between gap-3">
                        <div className="text-[12px] uppercase tracking-[0.16em] text-white/40">
                          Path · illustrative
                        </div>
                        <div className="text-[22px] tabular">
                          {formatUsd(
                            market.price,
                            market.price > 100 ? 0 : 2,
                          )}
                        </div>
                      </div>
                      <MarketChart market={market} accent="#2ec48e" height={150} />
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] uppercase tracking-[0.14em] text-white/40">
                        <span>vol {(market.vol * 100).toFixed(0)}%</span>
                        {research.drivers.slice(0, 2).map((d) => (
                          <span key={d}>{d}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="absolute right-6 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-2">
          {slides.map((m, i) => (
            <button
              key={m.id}
              type="button"
              data-no-drag
              aria-label={`Go to ${m.symbol}`}
              onClick={() => {
                idxRef.current = i;
                setIdx(i);
                targetRef.current = -i * window.innerHeight * 0.85;
              }}
              className="flex size-5 items-center justify-center"
            >
              <span
                className="rounded-full transition-all duration-300"
                style={{
                  width: i === idx ? 6 : 4,
                  height: i === idx ? 6 : 4,
                  background:
                    i === idx ? "#2ec48e" : "rgba(255,255,255,0.22)",
                }}
              />
            </button>
          ))}
        </div>
      </section>

      <ResearchMagnifier
        market={activeMarket}
        open={researchId != null}
        onClose={closeResearch}
      />
    </>
  );
}
