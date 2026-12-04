"use client";

import { useState } from "react";
import { GhostPill } from "@/components/ui/GhostPill";

export function StakeBoard() {
  const [amount, setAmount] = useState(100);

  return (
    <div className="min-h-[100dvh] bg-obsidian pt-[66px] text-paper">
      <div className="page-shell grid gap-14 py-14 lg:grid-cols-[1.1fr_0.9fr]">
        <section>
          <h1
            className="font-light"
            style={{
              fontSize: "clamp(2rem, 5vw, 3.4rem)",
              lineHeight: 1.05,
            }}
          >
            Stake / fuel
          </h1>
          <p className="mt-5 max-w-[46ch] text-[16px] leading-[1.45] text-paper/55">
            $XPR prepaid as engine fuel. Stakers back Hard Floor and earn its
            premiums. Figures below are illustrative until contracts are live.
          </p>

          <ul className="mt-14 space-y-10">
            {[
              {
                t: "Fuel",
                b: "Work is prepaid; burned by the hour. Unused fuel returns at close.",
              },
              {
                t: "Hard Floor",
                b: "2% of budget once, paid in $XPR. Pool pays the difference if a gap jumps past your floor.",
              },
              {
                t: "Exit",
                b: "Unstake takes 7 days. Creator fees from $XPR trading go to stakers.",
              },
            ].map((row) => (
              <li key={row.t} className="border-t border-white/12 pt-6">
                <h2 className="text-[29px]">{row.t}</h2>
                <p className="mt-3 max-w-[44ch] text-[15px] text-paper/50">
                  {row.b}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <aside className="border border-white/15 p-8 lg:self-start">
          <div className="text-[12px] uppercase tracking-[0.2em] text-paper/45">
            Pool · illustrative
          </div>
          <dl className="mt-8 space-y-5">
            <div className="flex justify-between border-b border-white/10 pb-3">
              <dt className="text-[12px] uppercase tracking-[0.14em] text-paper/45">
                Staked
              </dt>
              <dd className="tabular text-[18px]">1.24M $XPR</dd>
            </div>
            <div className="flex justify-between border-b border-white/10 pb-3">
              <dt className="text-[12px] uppercase tracking-[0.14em] text-paper/45">
                Daily cover limit
              </dt>
              <dd className="tabular text-[18px]">$48k</dd>
            </div>
            <div className="flex justify-between border-b border-white/10 pb-3">
              <dt className="text-[12px] uppercase tracking-[0.14em] text-paper/45">
                Your stake
              </dt>
              <dd className="tabular text-[18px]">0</dd>
            </div>
          </dl>

          <label className="mt-10 block">
            <div className="mb-3 text-[12px] uppercase tracking-[0.18em] text-paper/45">
              Stake amount
            </div>
            <input
              type="number"
              min={1}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full border border-white/20 bg-transparent px-4 py-3 text-[18px] tabular outline-none focus:border-paper"
            />
          </label>

          <div className="mt-8 space-y-3">
            <GhostPill tone="filled" className="w-full">
              Stake $XPR
            </GhostPill>
            <GhostPill tone="dark" className="w-full">
              Claim rewards
            </GhostPill>
          </div>
        </aside>
      </div>
    </div>
  );
}
