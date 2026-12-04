"use client";

import Link from "next/link";
import { RESEARCH_ARTICLES } from "@/lib/researchArticles";

/**
 * Desk newsroom — centered title, faint gray circuit board backdrop.
 */
export function DeskNews() {
  return (
    <section
      id="desk"
      data-nav-surface="light"
      className="relative overflow-hidden bg-[#eef1f5] text-[#0052cc]"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.22]"
        aria-hidden
      >
        <CircuitBoardBg />
      </div>

      <div className="section-pad relative z-[1] mx-auto w-full max-w-[1280px]">
        <div data-aos="fade-up" className="mx-auto max-w-[36rem] text-center">
          <h2
            className="font-semibold tracking-[-0.03em]"
            style={{ fontSize: "clamp(2.6rem, 6vw, 4.5rem)", lineHeight: 1.05 }}
          >
            Desk
          </h2>
          <p className="mx-auto mt-4 max-w-[40ch] text-[15px] leading-relaxed text-[#0052cc]/70">
            Research notes from the tape — floors, perps, and product updates
            while the engine comes online.
          </p>
          <Link
            href="/research"
            className="mt-5 inline-block text-[14px] font-semibold underline-offset-4 hover:underline"
          >
            All research →
          </Link>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {RESEARCH_ARTICLES.map((item, i) => (
            <article
              key={item.slug}
              data-aos="fade-up"
              data-aos-delay={String(i * 100)}
              className="soft-shadow-light flex flex-col overflow-hidden rounded-2xl border border-[#0052cc]/12 bg-white/95 p-6 sm:p-7"
            >
              <div className="flex flex-wrap gap-2">
                <span className="rounded-md bg-[#d6e6ff] px-2.5 py-1 text-[11px] font-medium text-[#0052cc]">
                  {item.tag}
                </span>
                <span className="rounded-md bg-[#d6e6ff] px-2.5 py-1 text-[11px] font-medium tabular-nums text-[#0052cc]">
                  {item.date}
                </span>
              </div>
              <h3 className="mt-5 text-[22px] font-semibold leading-snug tracking-[-0.02em]">
                {item.title}
              </h3>
              <Link
                href={`/research/${item.slug}`}
                className="mt-4 text-[14px] font-medium underline-offset-4 hover:underline"
              >
                Read more
              </Link>
              <div className="mt-8 aspect-square overflow-hidden rounded-xl bg-[#e8f0ff]">
                <ArticleArt slug={item.slug} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CircuitBoardBg() {
  return (
    <svg
      className="h-full w-full"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="1200" height="800" fill="#e8ebef" />
      <g
        fill="none"
        stroke="#6b7280"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Horizontal rails */}
        <path d="M40 120 H320 Q340 120 340 140 V220 Q340 240 360 240 H580" />
        <path d="M620 240 H860 Q880 240 880 260 V340 Q880 360 900 360 H1160" />
        <path d="M40 400 H200 Q220 400 220 420 V500 Q220 520 240 520 H520" />
        <path d="M560 520 H780 Q800 520 800 540 V620 Q800 640 820 640 H1160" />
        <path d="M80 700 H420 Q440 700 440 680 V600" />
        <path d="M480 280 H700 Q720 280 720 300 V380" />
        <path d="M100 40 V100 Q100 120 120 120 H280" />
        <path d="M980 80 V160 Q980 180 960 180 H740" />
        <path d="M1100 480 V560 Q1100 580 1080 580 H920" />
        <path d="M60 560 H160 Q180 560 180 580 V660 Q180 680 200 680 H360" />
        {/* Vertical bridges */}
        <path d="M340 140 V40" />
        <path d="M580 240 V160 Q580 140 600 140 H680" />
        <path d="M520 520 V440" />
        <path d="M720 300 V220" />
        <path d="M440 600 V520" />
        {/* Cross links */}
        <path d="M400 320 H520 Q540 320 540 340 V400" />
        <path d="M640 400 H760 Q780 400 780 420 V500" />
        <path d="M860 360 V440 Q860 460 840 460 H700" />
      </g>
      {/* Nodes / pads */}
      <g fill="#6b7280">
        {[
          [340, 120],
          [580, 240],
          [880, 240],
          [220, 400],
          [520, 520],
          [800, 520],
          [440, 700],
          [720, 280],
          [100, 40],
          [980, 80],
          [1100, 480],
          [180, 560],
          [400, 320],
          [640, 400],
          [860, 360],
          [680, 140],
          [760, 500],
          [200, 680],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="4.5" fill="#9ca3af" />
            <circle cx={x} cy={y} r="2" fill="#e8ebef" />
          </g>
        ))}
      </g>
      {/* IC-style blocks */}
      <g fill="#9ca3af" opacity="0.55">
        <rect x="300" y="300" width="56" height="36" rx="3" />
        <rect x="900" y="300" width="48" height="48" rx="3" />
        <rect x="500" y="620" width="64" height="28" rx="3" />
        <rect x="140" y="200" width="40" height="40" rx="3" />
      </g>
      <g fill="#e8ebef">
        {[0, 1, 2, 3].map((i) => (
          <circle key={`a-${i}`} cx={312 + i * 10} cy={318} r="2.2" />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <circle key={`b-${i}`} cx={912 + (i % 2) * 12} cy={312 + Math.floor(i / 2) * 12} r="2.2" />
        ))}
      </g>
    </svg>
  );
}

function ArticleArt({ slug }: { slug: string }) {
  if (slug === "btc-tape-replay") {
    return (
      <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden>
        <rect width="240" height="240" fill="#e8f0ff" />
        <text
          x="20"
          y="36"
          fill="#0052cc"
          fontSize="11"
          fontFamily="ui-monospace, monospace"
          opacity="0.7"
        >
          BTCUSDT · 4h
        </text>
        {[48, 84, 120, 156, 192].map((x, i) => {
          const up = i % 2 === 0;
          const h = 36 + (i % 3) * 14;
          const y = up ? 130 - h : 110;
          const color = up ? "#2ec48e" : "#e05d5d";
          return (
            <g key={x}>
              <line
                x1={x}
                x2={x}
                y1={y - 14}
                y2={y + h + 14}
                stroke={color}
                strokeWidth="2"
              />
              <rect x={x - 10} y={y} width="20" height={h} rx="4" fill={color} />
            </g>
          );
        })}
        <path
          d="M40 190 H200"
          stroke="#0052cc"
          strokeOpacity="0.25"
          strokeDasharray="4 4"
        />
      </svg>
    );
  }

  if (slug === "floor-vs-uncapped-leverage") {
    return (
      <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden>
        <rect width="240" height="240" fill="#e8f0ff" />
        <text x="20" y="36" fill="#0052cc" fontSize="11" opacity="0.7">
          FLOOR vs UNCAPPED
        </text>
        <path
          d="M36 170 C70 40, 110 210, 150 70 S210 40, 220 90"
          fill="none"
          stroke="#e05d5d"
          strokeWidth="2.5"
          strokeOpacity="0.55"
        />
        <path
          d="M36 170 C70 80, 110 150, 150 100 S200 120, 220 118"
          fill="none"
          stroke="#2ec48e"
          strokeWidth="3"
        />
        <path
          d="M36 170 H220"
          stroke="#0052cc"
          strokeWidth="2"
          strokeDasharray="6 5"
        />
        <text x="150" y="188" fill="#0052cc" fontSize="10" fontWeight="600">
          −budget floor
        </text>
      </svg>
    );
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 bg-[#0052cc] p-6 text-white">
      <div className="grid size-12 grid-cols-3 gap-1">
        {Array.from({ length: 9 }).map((_, i) => (
          <span
            key={i}
            className="rounded-[2px] bg-white"
            style={{ opacity: 0.35 + (i % 3) * 0.22 }}
          />
        ))}
      </div>
      <div className="text-center">
        <div className="text-[12px] font-semibold tracking-[0.18em] uppercase">
          xperp
        </div>
        <div className="mt-1 text-[11px] text-white/70">Named floor · Elysium</div>
      </div>
    </div>
  );
}
