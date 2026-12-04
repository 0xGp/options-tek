# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Next.js (latest App Router) + React + TypeScript + Tailwind CSS v4 + Zustand for trade/UI state. Chosen from the user's explicit stack preference (Next.js new version, Zustand or Context for fast reload); Zustand selected for high-churn terminal form/quote state.

## Users

Primary users are active crypto / Hyperliquid-style traders who want option-like upside without resting stop orders that get hunted. They open a conviction with a named maximum loss (floor), hold through volatility, and want the position to grow/melt like an option while funds stay under their wallet's control. Secondary users: $token stakers who back Hard Floor cover and earn premiums.

## Product Purpose

xperp is synthetic options on Elysium: traders pick call or put, strike, term (days), and the most they can lose. An engine holds a perp at option delta, resizes as price moves, and closes at the floor, at expiry, or on request. Success means traders can express directional conviction with a hard loss budget, transparent pricing, and an on-chain decision record — without keys the product can withdraw with.

## Positioning

Same product shape as yutori (options built from perps with a named floor), built as **xperp** for the Elysium chain. Differentiator is the product mechanism itself: budget = premium = floor; engine-enforced delta hedging; Hard Floor gap cover from staked fuel token; decisions anchored on Elysium. Neighboring perp UIs and prediction markets cannot truthfully claim the same "named floor + option convexity from a perp" loop without copying the engine.

## Operating Context

- Marketing landing explains conviction / floor / engine in plain language.
- Trade terminal: market picker, Up·call / Down·put, term, strike, max loss, live quote (vol, delta, size, fees, account needs), open position.
- Open positions and PnL cards for shared results.
- Stake / fuel / Hard Floor explainer and actions.
- Wallet-connected flows; illustrative quotes allowed when the engine is offline.
- Reference behavior and copy patterns observed from yutori.trade; xperp is a distinct brand, not a reskin claim of ownership.

## Capabilities and Constraints

**Confirmed v1 surfaces (UI pass first):** landing, terminal, positions / PnL, stake / fuel / Hard Floor, app shell + nav.

**Confirmed product behaviors to design for (UI may mock data initially):**
- Markets across crypto (and later stocks/indices/commodities as data allows)
- Call / put, strike (incl. ATM), term presets (e.g. 1–30+ days / quarterly)
- Max loss budget as premium and floor
- Quote panel: volatility, delta/exposure, size, open fee, account needs / holds, engine fuel
- Hard Floor toggle / cover when available per market
- Engine fuel prepaid in product token; used fuel burned
- Positions close at floor, expiry, or early close

**Open / deferred (not blocking UI):**
- Exact token ticker and contract addresses for xperp
- Whether hedging uses Hyperliquid perps, Elysium-native perps, or another venue
- Live engine availability vs mock quotes in the first UI milestone
- Legal / geo restrictions

## Brand Commitments

- Product name: **xperp** (binding).
- Visual direction (updated from Yutori + Fomo references): **dark terminal landing** — `#0b0b0b` surfaces, glass panels, call `#2ec48e` / put `#e05d5d` for trade actions only; Fomo-style scroll chart with avatar drops; Yutori-like order demo in hero. Ghost pills + sharp chrome retained from DESIGN.md. Cinema reel remains a markets picker with magnifier research.
- Design-system authority for tokens: `DESIGN.md`, `theme.css`, `variables.css`, `tokens.json`.

## Evidence on Hand

- `DESIGN.md` — Monopo Saigon style reference (light monochrome + iridescent media).
- `cinema-reel.md` — vertical snap-physics reel interaction spec to adapt.
- `theme.css` / `variables.css` / `tokens.json` — extracted tokens.
- External reference: https://yutori.trade/ and https://yutori.trade/terminal (product behavior and IA reference only).
- No owned logos, screenshots, or token assets in-repo yet — do not fabricate testimonials, live stats, or contract claims.

## Product Principles

1. **Floor first** — the max-loss number is the product; every trade surface makes budget, floor, and close conditions obvious.
2. **Nothing hidden** — pricing inputs (vol, delta, size, fees, fuel) stay readable; prefer four clear lines over dense trader chrome.
3. **Wallet custody** — UI must never imply the product can withdraw user funds; trade-only / contract-scoped language only.
4. **Elysium-native record** — when showing trust, point to on-chain anchors and burns, not marketing badges.
5. **Calm conviction** — editorial restraint over casino aesthetics; motion serves understanding of markets and positions.

## Accessibility & Inclusion

No product-specific standard locked yet. Default to WCAG-minded contrast on monochrome surfaces, keyboardable terminal controls, and reduced-motion respect for reel/hero motion.
