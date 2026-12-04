export type ResearchArticle = {
  slug: string;
  tag: string;
  date: string;
  title: string;
  excerpt: string;
  body: string[];
};

export const RESEARCH_ARTICLES: ResearchArticle[] = [
  {
    slug: "named-floors-on-elysium",
    tag: "Product",
    date: "12.3.2026",
    title: "xperp terminal opens with named floors on Elysium",
    excerpt:
      "Open a call or put with a budget that is also your max loss — settled on Elysium.",
    body: [
      "xperp turns perp exposure into synthetic options with a named floor. Your budget buys units and sets the close rule the engine enforces.",
      "That means conviction without an uncapped liquidation path. When P&L hits −budget, the position closes — not because a resting stop got hunted, but because the floor is the product.",
      "The terminal ships first with illustrative quotes; the tape on the homepage already replays real BTCUSDT structure so you can practice reading risk before you size.",
    ],
  },
  {
    slug: "btc-tape-replay",
    tag: "Markets",
    date: "12.1.2026",
    title: "BTC 4h tape now powers the live replay on the homepage",
    excerpt:
      "Last-month BTCUSDT candles stream through the chart so structure feels like a live desk.",
    body: [
      "The homepage tape pulls BTCUSDT 4h candles for the trailing thirty days and replays them candle by candle.",
      "Green and red bodies, volume under the pane, OHLC strip on top — the same grammar a terminal uses, without pretending the engine is live yet.",
      "Use it to spot wicks and ranges before you name a floor in the terminal.",
    ],
  },
  {
    slug: "floor-vs-uncapped-leverage",
    tag: "Research",
    date: "11.28.2026",
    title: "Why a floor beats uncapped leverage when conviction is binary",
    excerpt:
      "Binary theses need a hard max loss — leverage alone keeps the left tail open.",
    body: [
      "When your thesis is binary — up or flat — uncapped leverage still leaves an open left tail. A wick can erase the account before the move you wanted arrives.",
      "A named floor flips the payoff: you keep upside shaped by delta, and loss stops at the budget you chose. That is option-like risk without pretending a stop order is private.",
      "xperp encodes that rule in the engine. Read the FAQ for the short version, or open the terminal and size a floor on a market you already understand.",
    ],
  },
];

export function getArticle(slug: string) {
  return RESEARCH_ARTICLES.find((a) => a.slug === slug);
}
