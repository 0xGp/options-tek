const LINES = [
  {
    symbol: "σ",
    title: "The price of the room",
    body: "Volatility from oracle prices kept on chain — realized × cushion. No hidden fee curve.",
  },
  {
    symbol: "q",
    title: "Budget buys units",
    body: "Your budget B buys q units at Black–Scholes price C. That same number is your floor.",
  },
  {
    symbol: "Δ",
    title: "Engine holds the delta",
    body: "The perp is resized whenever it drifts more than 5% of q from target — grows when you are right, melts when wrong.",
  },
  {
    symbol: "B",
    title: "Floor is enforced",
    body: "P&L ≤ −B ⇒ close. The floor is enforced by the engine, not a resting stop everyone can hunt.",
  },
];

export function Mechanics() {
  return (
    <section
      data-nav-surface="dark"
      className="border-t border-white/10 bg-terminal py-[calc(var(--section-gap)*2)] text-paper"
    >
      <div className="page-shell-wide">
        <h2
          className="max-w-[14ch] font-light"
          style={{
            fontSize: "clamp(2.25rem, 6vw, 4.2rem)",
            lineHeight: 1.1,
          }}
        >
          Four lines. Nothing hidden.
        </h2>
        <p className="mt-5 max-w-[48ch] text-[15px] leading-[1.5] text-white/50">
          Same product shape as the terminals you know — call, put, strike, term,
          max loss — with the math written in plain language before you sign.
        </p>

        <ul className="mt-14 grid gap-6 md:grid-cols-2">
          {LINES.map((line) => (
            <li key={line.symbol} className="glass-panel p-6 sm:p-8">
              <div className="text-[12px] uppercase tracking-[0.22em] text-white/35">
                {line.symbol}
              </div>
              <h3 className="mt-4 text-[24px] leading-[1.15] sm:text-[29px]">
                {line.title}
              </h3>
              <p className="mt-4 max-w-[40ch] text-[15px] leading-[1.5] text-white/55">
                {line.body}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
