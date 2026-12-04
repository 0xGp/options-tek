---
name: xperp-brand
description: >-
  xperp brand identity skill: minimal modern logo system, color shades, banners,
  and product chrome rules for paper + Elysium modes. Use when designing logos,
  banners, social covers, favicons, nav marks, pitch visuals, or enforcing xperp
  visual identity. Inspired by ui-ux-pro-max design skill workflows (logo, banner,
  CIP routing) scoped to xperp.
---

# xperp brand

Minimal · modern · clean. Fintech desk energy without slop.

Load full specs from `docs/brand/guidelines.md` and reusable assets under `public/brand/`.

## When to use

- Logo / favicon / app icon / wordmark
- Banners (hero, social, ads, stories)
- Color shade systems for Paper vs Elysium surfaces
- Marketing comps that must match the live terminal

## Brand snapshot

| Item | Value |
| --- | --- |
| Name | `xperp` |
| Mark | 3×3 grid (`public/brand/xperp-mark.svg`) |
| Blue | `#0052CC` |
| Ink | `#0B0B0B` |
| Call / Put | `#2EC48E` / `#E05D5D` |
| Modes | **Paper** · **Elysium** (mainnet) |

## Logo workflow

1. Prefer **SVG** for product: `xperp-mark.svg`, `xperp-mark-mono.svg`, `xperp-wordmark.svg`
2. For AI comps, generate on **white background**, flat vector, no glow
3. Style: minimal geometric / abstract mark — never ornate or 3D
4. Clear space ≥ one grid cell; min 16px digital
5. After generating, offer an HTML gallery of options

### Prompt skeleton (logo)

```
Minimal modern fintech logo for xperp, flat vector, white background,
3x3 geometric grid mark in #0052CC and #0B0B0B, no glow, no gradients,
app-icon ready, centered, generous padding
```

## Banner workflow

Route by purpose (from ui-ux-pro-max design skill sizes):

| Need | Size | Shade set |
| --- | --- | --- |
| Site hero | 1920×1080 / 16:9 | Blue field |
| Product / desk | 16:9 | Terminal dark |
| Instagram post | 1080×1080 | Ice |
| Story / TikTok | 1080×1920 / 9:16 | Mint |
| LinkedIn / docs | 16:9 | Ink editorial |

### Existing banner assets

| Shade | File |
| --- | --- |
| Blue | `public/brand/xperp-banner-blue.jpg` |
| Dark | `public/brand/xperp-banner-dark.jpg` |
| Ice | `public/brand/xperp-banner-ice.jpg` |
| Mint | `public/brand/xperp-banner-mint.jpg` |
| Ink | `public/brand/xperp-banner-ink.jpg` |

### Banner rules

- One headline + optional one supporting line + one CTA group max
- Brand mark or wordmark must remain a hero-level signal
- Safe zone: critical content in central 70–80%
- No purple-on-white AI defaults, no cream+terracotta, no neon spam
- Long = call green; Short / loss = put red when showing direction

### Prompt skeleton (banner)

```
Wide 16:9 banner for xperp, minimal geometric flat design,
[BLUE|#0052CC | DARK|#0B0B0B | ICE|soft blue-white | MINT|#2EC48E→#0052CC] field,
white xperp wordmark + grid mark, short line about Paper and Elysium perps,
clean modern fintech, no photos, no clutter
```

## Product chrome mapping

| Surface | Treatment |
| --- | --- |
| Marketing hero | Blue `#0052CC`, white type, solid white CTAs |
| Terminal / P&L | Ink `#0B0B0B`, Inter, tabular nums |
| Mode toggle | Paper \| Elysium |
| Profit / loss | Call / Put tokens only |

## Do / Don’t

**Do**

- Use SVG marks in nav and favicon
- Keep banners shade-consistent within a campaign
- Show P&L with `+` and semantic color + non-color cue

**Don’t**

- Replace the grid mark with a generic crypto rocket
- Mix more than two accent hues besides call/put on one banner
- Put Stake/Research chrome back into primary nav without ask

## Output checklist

- [ ] Correct asset path under `public/brand/`
- [ ] Contrast readable on chosen shade
- [ ] Wordmark spelling `xperp`
- [ ] Mode language Paper / Elysium when relevant
- [ ] No secret keys or contract addresses in brand art
