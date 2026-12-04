import { GhostPill } from "@/components/ui/GhostPill";

const POINTS = [
  {
    title: "Fuel",
    body: "Engine work is prepaid in $XPR. What it uses is burned. No token, no engine.",
  },
  {
    title: "Hard Floor",
    body: "A small fee covers a gap past your floor from staked $XPR, up to the pool's daily limit.",
  },
  {
    title: "Staking",
    body: "Stakers back Hard Floor covers and earn premiums. Exit takes 7 days.",
  },
  {
    title: "Record",
    body: "Every open, resize, and close is anchored on Elysium so anyone can check the log.",
  },
];

export function FuelSection() {
  return (
    <section
      data-nav-surface="dark"
      className="border-t border-white/10 bg-terminal py-[calc(var(--section-gap)*2)] text-paper"
    >
      <div className="page-shell-wide">
        <h2
          className="max-w-[12ch] font-light"
          style={{
            fontSize: "clamp(2.25rem, 6vw, 4.2rem)",
            lineHeight: 1.1,
          }}
        >
          $XPR runs the engine.
        </h2>
        <p className="mt-5 max-w-[46ch] text-[15px] leading-[1.5] text-white/50">
          Live on Elysium. Token ticker illustrative until contracts ship — the
          wiring is the product: fuel, cover, stake, burn.
        </p>

        <ul className="mt-14 grid gap-5 md:grid-cols-2">
          {POINTS.map((p) => (
            <li key={p.title} className="glass-panel p-6">
              <h3 className="text-[24px]">{p.title}</h3>
              <p className="mt-3 max-w-[40ch] text-[15px] leading-[1.5] text-white/55">
                {p.body}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-12">
          <GhostPill href="/stake" tone="dark">
            Stake / fuel
          </GhostPill>
        </div>
      </div>
    </section>
  );
}
