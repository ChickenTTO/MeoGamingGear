# Gaming Gear Showcase — Style Reference
> Midnight hardware gallery for custom mechanical keyboards, gaming mice, and desk-setup peripherals. Treat each section as a dark, museum-like plinth for one precisely lit hardware detail, with typography and blue controls operating as restrained labels around it.

**Theme:** dark  
**Style Reference:** Apple Midnight Hardware Gallery  
**Product Model Reference:** Gaming Gear Showcase & Storefront (Mechanical & Hall Effect Keyboards, Gaming Mice, Headsets & IEMs, Artisan Keycaps, Switches, Mousepads, Group Buys, Driver Hub)

This design system fuses Apple's obsidian-stage hardware reveal (`#000000`) and exhibition-scale SF Pro Display typography with the multi-category showcase, Group Buy drops, copyable promo vouchers, spec comparison, and Driver/Software hub of a dedicated gaming gear storefront. Pure Obsidian hero stages, Carbon charcoal content bands (`#1d1d1f`), uniform `28px` media corners, and zero drop shadows make the catalog feel like a controlled hardware exhibition rather than a cluttered e-commerce marketplace. Apple Blue (`#0071e3`) is reserved strictly for primary purchase and Group Buy order controls; Copper New (`#b64400`) marks `GROUP BUY` and `NEW` release annotations; Optical Yellow (`#ffd500`) highlights key technical performance specs.

## Tokens — Colors

| Name | Value | Token | Role |
|------|-------|-------|------|
| Obsidian | `#000000` | `--color-obsidian` | Hero flagship stage, studio hardware media frames, featured product cards on Carbon bands, and technical metric tiles |
| Graphite | `#0e0e0e` | `--color-graphite` | Sticky category filter bar and near-black local control surfaces |
| Carbon | `linear-gradient(#1d1d1f, #000000 288px)` | `--color-carbon` | Charcoal content bands, Group Buy showcase sections, gear comparison panels, Driver Hub, and dark text on white surfaces |
| Steel | `#333336` | `--color-steel` | Hairline 1px product card borders, translucent pagination pills, and dark chrome dividers |
| Slate | `#6e6e73` | `--color-slate` | Search and device-selector input outlines, secondary dividers, and outlined secondary pill borders |
| Ash | `#86868b` | `--color-ash` | Short spec summaries, muted explanatory copy, inactive filter tabs, Driver release dates, and metadata |
| Porcelain | `#f5f5f7` | `--color-porcelain` | Primary text on dark surfaces, product titles, prices, and pale alternate section backgrounds |
| White | `#ffffff` | `--color-white` | High-contrast text on blue pills, bright comparison cards, and primary utility icons |
| Apple Blue | `#0071e3` | `--color-apple-blue` | Filled primary conversion controls (`Buy Now`, `Join Group Buy`, `Checkout`) — a concentrated blue punctuates the monochrome purchase path |
| Electric Link | `#2997ff` | `--color-electric-link` | Links on black and charcoal surfaces (`View All`, `Download Driver`, `Copy Code`, `Setup Guide`) |
| Cobalt Link | `#0066cc` | `--color-cobalt-link` | Links on pale comparison cards and light policy or checkout surfaces |
| Copper New | `#b64400` | `--color-copper-new` | Text-only release-status annotations (`GROUP BUY`, `NEW`, `PRE-ORDER`, `LIMITED`) — never wrapped in a filled badge |
| Optical Yellow | `#ffd500` | `--color-optical-yellow` | Technical performance emphasis within hardware storytelling (`8KHz Polling`, `0.01mm Rapid Trigger`, `Hall Effect`) |

## Tokens — Typography

### SF Pro Text — Navigation, purchase controls, links, body copy, product prices, status markers, search inputs, voucher codes, and Driver listings. Compact negative tracking keeps dense catalog metadata visually quiet beside large hardware imagery. · `--font-sf-pro-text`
- **Substitute (full Latin & Vietnamese glyph support):** Inter
- **Weights:** 400, 500, 600
- **Sizes:** 12px, 14px, 17px, 20px, 26px, 44px
- **Line height:** 1.00, 1.18, 1.24, 1.29, 1.33, 1.43, 1.47
- **Letter spacing:** -0.264px at 12px, -0.224px at 14px, -0.374px at 17px, -0.38px at 20px, -0.26px at 26px, -0.132px at 44px
- **OpenType features:** `"tnum"` (required for aligned pricing and hardware specs), `"numr"`
- **Role:** Global utility bar, `Buy Now` / `Options` controls, pricing, promo vouchers, Driver lists, and setup guides.

### SF Pro Display — Section headers, flagship product names, hardware performance metrics (`8KHz`, `39g`, `0.01mm`), and exhibition-scale hero headlines. At 80px–96px, negative tracking compresses the 600 weight into a single sculptural block rather than a loud promotional banner. · `--font-sf-pro-display`
- **Substitute (full Latin & Vietnamese glyph support):** Inter
- **Weights:** 500, 600
- **Sizes:** 19px, 21px, 28px, 32px, 40px, 48px, 56px, 80px, 96px
- **Line height:** 1.00, 1.04, 1.05, 1.07, 1.08, 1.13, 1.14, 1.19, 1.21, 1.38
- **Letter spacing:** -1.44px at 96px, -1.2px at 80px, -0.84px at 56px, -0.24px at 48px, -0.12px at 40px, 0.128px at 32px, 0.196px at 28px, 0.231px at 21px, 0.228px at 19px
- **OpenType features:** `"tnum"`, `"numr"`
- **Role:** Hero statements, section titles (`Active Group Buys`, `Featured Gear`, `Compare Specs`), flagship keyboard/mouse titles, and technical metric callouts.

> **Multilingual / Diacritic Note:** If rendering Vietnamese or other multi-diacritic copy at Display sizes (56px–96px), keep `line-height` at `1.08`–`1.12` so stacked accent marks never clip or collide across lines.

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing | Token |
|------|--------|--------|------|-------------|----------------|-------|
| utility-nav | SF Pro Text | 400 | 12px | 1.33 | -0.12px | `--text-utility-nav` |
| body | SF Pro Text | 400 | 14px | 1.29 | -0.224px | `--text-body` |
| body-strong | SF Pro Text | 600 | 14px | 1.29 | -0.224px | `--text-body-strong` |
| section-nav | SF Pro Text | 500 | 17px | 1.47 | -0.374px | `--text-section-nav` |
| product-label | SF Pro Display | 600 | 19px | 1.21 | 0.228px | `--text-product-label` |
| feature-stat | SF Pro Display | 600 | 28px | 1.04 | 0.196px | `--text-feature-stat` |
| hero-product-name | SF Pro Display | 600 | 32px | 1.13 | 0.128px | `--text-hero-product-name` |
| display | SF Pro Display | 600 | 80px | 1.08 | -1.2px | `--text-display` |
| display-xl | SF Pro Display | 600 | 96px | 1.08 | -1.44px | `--text-display-xl` |

## Tokens — Spacing & Shapes

**Density:** comfortable

### Spacing Scale

| Name | Value | Token |
|------|-------|-------|
| 4 | 4px | `--spacing-4` |
| 6 | 6px | `--spacing-6` |
| 7 | 7px | `--spacing-7` |
| 8 | 8px | `--spacing-8` |
| 10 | 10px | `--spacing-10` |
| 12 | 12px | `--spacing-12` |
| 14 | 14px | `--spacing-14` |
| 16 | 16px | `--spacing-16` |
| 20 | 20px | `--spacing-20` |
| 24 | 24px | `--spacing-24` |
| 28 | 28px | `--spacing-28` |
| 32 | 32px | `--spacing-32` |
| 48 | 48px | `--spacing-48` |
| 90 | 90px | `--spacing-90` |
| 144 | 144px | `--spacing-144` |
| 210 | 210px | `--spacing-210` |

### Border Radius

| Element | Value |
|---------|-------|
| cards (product cards, Group Buy tiles, Driver cards) | 28px |
| links | 10px |
| pills (category filters, secondary actions, status chips) | 9999px |
| images (product media frames, feature sub-banners) | 28px |
| inputs (search bar, comparison selectors, newsletter field) | 980px |
| buttons (primary purchase pills) | 170px |
| navigation (sticky category bar, dropdown menus, cart drawer) | 20px |
| compactButtons (pricing capsule, copy-voucher button) | 36px |

### Shadows

| Name | Value | Token |
|------|-------|-------|
| subtle | `rgb(40, 40, 40) 0px 0px 0px 1px` | `--shadow-subtle` |
| subtle-2 | `rgb(110, 110, 115) 0px 0px 0px 1px` | `--shadow-subtle-2` |

### Layout

- **Section gap:** 24px (between modular bands; use 90px–144px for major narrative section breaks)
- **Card padding:** 16px (24px–32px for featured product cards and comparison panels)
- **Element gap:** 4px

## Components

### Global Utility Navigation
**Role:** 44px-tall global store navigation

Use a `#000000` bar with compact SF Pro Text at `12px/400`, `-0.12px` tracking, and `rgba(255,255,255,0.8)` labels. Place a minimal brand mark on the left, primary categories centered (`Keyboards`, `Mice`, `Headsets & IEM`, `Keycaps & Switches`, `Accessories`, `Group Buy`, `Drivers`), and thin `#cccccc` utility glyphs on the right (Search, Account, Cart with compact item count). Opened dropdown menus use `#161617` with a `20px` radius and a `1px` `#282828` keyline.

### Promo & Group Buy Announcement Strip
**Role:** Global announcement bar (active Group Buy drops, shipping updates, or promo codes)

Set the strip on `#1d1d1f` with `14px/400` SF Pro Text in `#f5f5f7`, `20px` line-height, and `-0.224px` tracking. Render embedded action links (`Explore Open Group Buys >`, `View Promo Codes >`) in Electric Link `#2997ff`.

### Sticky Category & Filter Bar
**Role:** Sticky local catalog navigation

Use a `#0e0e0e` contained bar with a `20px` radius and a `1px` `#282828` keyline. Section title on the left uses SF Pro Display `19px/600` in `#f5f5f7` (e.g., `Hall Effect Keyboards`, `Active Group Buys`); horizontal category filter tabs (`All`, `Keyboards`, `Mice`, `Headsets`, `IEM`, `SoundBar`, `Artisan`) use SF Pro Text `14px–17px/500`. Active tabs render in `#f5f5f7`, inactive tabs in `#86868b`.

### Blue Purchase Pill
**Role:** Filled primary conversion control (`Buy Now`, `Join Group Buy`, `Checkout`)

Fill with Apple Blue `#0071e3`, set `#ffffff` SF Pro Text at `12px/400` (`14px/500` in hero placements) with `16px` line-height and `-0.12px` tracking, and apply a `170px` radius. Compact card instances use `7px` vertical and `14px` horizontal padding.

### Dark Pricing Capsule
**Role:** Hero price or Group Buy deposit disclosure

Use `rgba(66,66,69,0.72)` fill with `rgba(255,255,255,0.85)` `tabular-nums` copy (e.g., `From $129` or `Deposit 500.000₫`) and a `36px` radius. Pair it directly beside the `Blue Purchase Pill` along the lower edge of the hero stage.

### Outlined Explore Pill
**Role:** Secondary catalog and card control (`Options`, `View Specs`, `View All`)

Use transparent fill, `#f5f5f7` text, a `1px` `#6e6e73` outline, and a `9999px` radius. Keep the label in SF Pro Text at `12px/400`, `16px` line-height, and `-0.12px` tracking.

### Hero Flagship Hardware Stage
**Role:** Full-bleed flagship product reveal (e.g., HE Rapid Trigger Keyboard or 8K Superlight Mouse)

Place a high-resolution studio render or rim-lit hardware photo on an uninterrupted `#000000` stage. Set the product name in `#f5f5f7` SF Pro Display `32px/600`, followed by an `80px/600` (`1.08` line-height, `-1.2px` tracking) display statement in `#f5f5f7`; anchor the `Dark Pricing Capsule` and `Blue Purchase Pill` along the lower edge. Never overlay loud sale ribbons or scrolling banners over the hardware.

### Category Quick-Access Strip
**Role:** Rapid category launcher below the hero (`Keyboards`, `Mice`, `Headsets`, `IEM`, `SoundBar`, `Artisan`)

Arrange a horizontal grid of `#1d1d1f` tiles (or `#000000` tiles inside a `#1d1d1f` band) with a `28px` radius, no drop shadow, and a subtle `1px` `#333336` border on hover. Center an isolated dark-studio product cutout above a `#f5f5f7` SF Pro Display `19px/600` category label.

### Product & Group Buy Showcase Card
**Role:** Modular product card for Group Buys, Best Sellers, and Category grids

Use `#000000` fill (on `#1d1d1f` bands) or `#1d1d1f` fill (on `#000000` bands), a `28px` radius, no drop shadow, and a hairline `1px` `#333336` border. Maintain a strict 4-layer vertical hierarchy:
1. Text-only status marker at top-left in `Copper New #b64400` (`GROUP BUY`, `NEW`, `LIMITED`) or `Ash #86868b` (`IN STOCK`) — no colored badge containers.
2. Centered `1:1` or `4:3` studio hardware shot with generous breathing room.
3. Product title in SF Pro Display `19px/600` `#f5f5f7` (max 2 lines) + 1-line technical summary in `#86868b` (e.g., `Hall Effect Switch · 8KHz · Gasket Mount`).
4. Bottom row: `tabular-nums` price in SF Pro Text `14px/600` `#f5f5f7` on the left + `Outlined Explore Pill` (`Options`) or `Blue Purchase Pill` (`Order`) on the right.

### Copyable Voucher Capsule
**Role:** Restrained promo code block replacing loud discount banners

Arrange a 3-column grid of `#000000` cards inside a `#1d1d1f` band, with `28px` radius and a `1px` `#333336` hairline border. Display the uppercase promo code in SF Pro Display `19px/600` `#f5f5f7`, eligibility and expiry metadata in SF Pro Text `12px–14px` `#86868b`, and a compact copy button (`36px` radius, Electric Link `#2997ff` label that toggles to `Copied`).

### Feature Metric Tile
**Role:** Hardware engineering and capability highlight

Use `#000000` fill and a `28px` radius with no drop shadow. Pair an extreme macro crop (magnetic switch stem, CNC aluminum bevel, optical sensor, or frosted shell) with a `#f5f5f7` SF Pro Display `28px/600` metric (using `Optical Yellow #ffd500` sparingly for standout figures like `0.01mm` or `8000Hz`) and `#86868b` supporting copy.

### Gear Comparison Panel
**Role:** Side-by-side keyboard or mouse comparison workspace

Set the parent workspace on `#1d1d1f` with a `28px` radius and no shadow. Lead with a `#f5f5f7` SF Pro Display `40px–48px/600` heading (e.g., `Compare specs. Pick your edge.`), two `Device Selector Input` controls, and a symmetric grid of Obsidian `#000000` `Feature Metric Tiles` comparing Switch/Sensor, Polling Rate, Connectivity, Weight, Battery, and Price.

### Device Selector Input
**Role:** Product search bar, comparison picker, or newsletter email field

Use `rgba(255,255,255,0.04)` fill, a `1px` `#6e6e73` border, `#f5f5f7` input text, `980px` radius, and `24px` left / `45px` right padding. Apply a `1px` Apple Blue `#0071e3` focus outline with a `1px` offset.

### Driver & Support Hub Card
**Role:** Software, Web Configurator, Firmware, and Manual downloads

Use a 3-column grid of `#000000` cards on a `#1d1d1f` band with a `28px` radius and `24px` padding. Include a muted category kicker (`DRIVER · KEYBOARD`) in `#86868b`, title in SF Pro Display `19px/600` `#f5f5f7`, release date in `#86868b`, and a direct Electric Link `#2997ff` action (`Launch Web Driver >` / `Download >`).

### New Release & Group Buy Marker
**Role:** Minimal release or drop-status label

Render as text-only Copper New `#b64400` in SF Pro Text `12px/600`, `16px` line-height, and `-0.12px` tracking. Never place it inside a filled pill or corner sticker.

### Pale Comparison Card
**Role:** Deliberate light-mode reset for detailed spec tables or order summaries

Use `#ffffff` fill, `#1d1d1f` text, a `28px` radius, and no drop shadow. Preserve the same `16px–24px` internal spacing rhythm as dark tiles; use Cobalt Link `#0066cc` for links.

## Do's and Don'ts

### Do
- Use Obsidian `#000000` for full-bleed flagship reveals, hardware media stages, and `Feature Metric Tile` backgrounds.
- Set dark-surface headlines and product names in Porcelain `#f5f5f7`; use Ash `#86868b` for specs and metadata.
- Apply `28px` corners consistently across product cards, Group Buy tiles, voucher capsules, Driver cards, and comparison panels.
- Reserve Apple Blue `#0071e3` filled pills (`170px` radius) strictly for `Buy Now`, `Join Group Buy`, and `Checkout` controls.
- Use text-only `Copper New #b64400` for `GROUP BUY` and `NEW` markers, and use `Optical Yellow #ffd500` sparingly for headline hardware specs (`8KHz`, `0.01mm RT`).
- Enforce `tabular-nums` on all prices and technical specs so numeric columns align cleanly.
- Keep global utility navigation at `44px` height and local sticky filter bars at `20px` radius.

### Don't
- Do not use drop shadows on product cards, hardware media, or comparison panels; separate layers with `#000000` ↔ `#1d1d1f` shifts and `1px` `#333336` keylines.
- Do not add neon RGB gradients, bright red flash-sale stickers, animated "HOT" badges, or stacked promo tags over product photography.
- Do not use Apple Blue `#0071e3` as a section background or product card fill.
- Do not round cards below `28px` or replace pill CTAs with sharp rectangular buttons.
- Do not use pure White `#ffffff` as the default dark-surface headline color when Porcelain `#f5f5f7` is available.
- Do not use Copper New `#b64400` for error states, buttons, or large display headings.
- Do not introduce gradients beyond the subtle Carbon `#1d1d1f`-to-Obsidian `#000000` section fade.

## Surfaces

| Level | Name | Value | Purpose |
|-------|------|-------|---------|
| 0 | Obsidian Stage | `#000000` | Full-bleed hero, studio hardware media, product cards inside Carbon bands, and technical metric tiles. |
| 1 | Graphite Chrome | `#0e0e0e` | Sticky category filter bar, local navigation, and dark control chrome. |
| 2 | Carbon Panel | `#1d1d1f` | Group Buy bands, catalog sections, voucher strips, comparison workspaces, and the Driver Hub. |
| 3 | White Comparison | `#ffffff` | Light-mode spec comparison tables or checkout/policy summaries used as intentional visual resets. |

## Elevation

Elevation is virtually absent: establish depth through pure black (`#000000`) to charcoal (`#1d1d1f`) surface transitions, hairline `1px` keylines, blur-backed sticky bars, and `28px` card geometry. The only shadow-like treatment is a `1px` outline — `rgb(40, 40, 40) 0px 0px 0px 1px` on navigation/drawers and `rgb(110, 110, 115) 0px 0px 0px 1px` on compact outlined controls.

## Imagery

Imagery is strictly hardware-first: crisp studio shots of CNC mechanical keyboards, ultralight gaming mice, headsets and IEMs, macro Hall Effect magnetic switches, and resin artisan keycaps. Isolate hardware against pure `#000000` or deep neutral-dark backgrounds with high-contrast rim lighting that reveals anodized aluminum textures, frosted translucent shells, and keycap legends. Never bake marketplace borders, discount text, or watermarks into product photos — all status labels, pricing, and specs live cleanly in the UI outside the `28px` media frame.

## Layout

The homepage flows as a dark, full-bleed hardware exhibition structured for a gaming gear storefront:
1. **Global Utility Navigation (`44px`, `#000000`)** + **Promo/Group Buy Announcement Strip (`#1d1d1f`)**.
2. **Hero Flagship Hardware Stage (`#000000`)**: Centered studio render of a flagship HE keyboard or wireless mouse, `32px` product name, `80px` statement, and lower-edge pricing capsule + `Buy Now` pill.
3. **Category Quick-Access Strip (`#1d1d1f` / `#000000`)**: 6 horizontal quick-access tiles (`Keyboards`, `Mice`, `Headsets`, `IEM`, `SoundBar`, `Artisan`).
4. **Active Group Buys (`#1d1d1f` band)**: Exhibition header, category filter bar, 3–4 column grid of Obsidian `#000000` `28px` `Product & Group Buy Showcase Cards`, and a `View All Group Buys` link.
5. **Promo Vouchers (`#000000` band)**: 3-column grid of minimal `Copyable Voucher Capsules`.
6. **Best Sellers & Category Showcase (`#1d1d1f` band)**: Tabbed catalog switched via the `Sticky Category & Filter Bar` (`Keyboards`, `Mice`, `Headsets`, `Accessories`, `Mousepads`).
7. **Hardware Engineering & Gear Comparison (`#000000` → `#1d1d1f`)**: `Feature Metric Tiles` (`0.01mm Rapid Trigger`, `8KHz Polling`, `Hall Effect`) leading into the interactive `Gear Comparison Panel`.
8. **Driver & Setup Guide Hub (`#1d1d1f` band)**: 3-column grid of `Driver & Support Hub Cards` for Web Drivers, firmware downloads, and user manuals.
9. **Newsletter & Footer (`#000000`)**: `980px`-radius drop-alert signup field and clean policy columns (Warranty, Shipping, Group Buy Policy, Socials).

## Agent Prompt Guide

Quick Color Reference:
- Obsidian: `#000000` — Hero flagship stage, hardware media frames, product cards on Carbon bands, metric tiles
- Graphite: `#0e0e0e` — Sticky category filter bar and dark control surfaces
- Carbon: `linear-gradient(#1d1d1f, #000000 288px)` — Group Buy bands, comparison panels, Driver Hub, dark text on light surfaces
- Steel: `#333336` — Hairline 1px product card borders and translucent pagination pills
- Slate: `#6e6e73` — Search inputs, comparison selectors, and outlined secondary pill borders
- Ash: `#86868b` — Supporting specs, inactive tabs, Driver dates, and metadata
- Porcelain: `#f5f5f7` — Primary dark-surface text, product titles, and prices
- White: `#ffffff` — Button text, bright comparison cards, and primary icons
- Apple Blue: `#0071e3` — `Buy Now`, `Join Group Buy`, and `Checkout` pills
- Electric Link: `#2997ff` — `View All`, `Download Driver`, and `Copy Code` links on dark surfaces
- Cobalt Link: `#0066cc` — Links on pale comparison and policy surfaces
- Copper New: `#b64400` — Text-only `GROUP BUY` and `NEW` status labels
- Optical Yellow: `#ffd500` — Technical performance emphasis (`8KHz`, `0.01mm RT`, `HE`)

Create an Obsidian Stage `#000000` hero with a centered rim-lit HE keyboard or gaming mouse render, a `#f5f5f7` SF Pro Display product label at `32px/600`, an `80px/600` (`1.08` line-height, `-1.2px` tracking) display statement, and a lower-edge purchase cluster pairing a `rgba(66,66,69,0.72)` `36px`-radius pricing capsule (`tabular-nums`) beside an Apple Blue `#0071e3` `170px`-radius Buy pill.
Create a Carbon `#1d1d1f` Group Buy showcase band with a 3–4 column grid of Obsidian `#000000` `28px`-radius product cards, `1px` `#333336` hairline borders, zero drop shadows, text-only Copper New `#b64400` `GROUP BUY` markers, isolated hardware photography, SF Pro Display `19px/600` `#f5f5f7` titles, `#86868b` 1-line specs, `tabular-nums` pricing, and `#6e6e73` outlined `Options` pills.
Create Obsidian `#000000` `28px`-radius `Feature Metric Tiles` with macro switch/sensor imagery, `#f5f5f7` SF Pro Display `28px/600` metrics (accenting standout figures in `#ffd500`), and `#86868b` supporting copy.
Create a Carbon `#1d1d1f` `28px`-radius `Gear Comparison Panel` with two `rgba(255,255,255,0.04)` `#6e6e73`-bordered `980px`-radius device selectors and a symmetric grid of `#000000` spec tiles, followed by a 3-column `#000000` `28px`-radius Driver & Support Hub with Electric Link `#2997ff` download actions.

## Quick Start

### CSS Custom Properties

```css
:root {
  /* Colors */
  --color-obsidian: #000000;
  --color-graphite: #0e0e0e;
  --color-carbon: #1d1d1f;
  --gradient-carbon: linear-gradient(#1d1d1f, #000000 288px);
  --color-steel: #333336;
  --color-slate: #6e6e73;
  --color-ash: #86868b;
  --color-porcelain: #f5f5f7;
  --color-white: #ffffff;
  --color-apple-blue: #0071e3;
  --color-electric-link: #2997ff;
  --color-cobalt-link: #0066cc;
  --color-copper-new: #b64400;
  --color-optical-yellow: #ffd500;

  /* Typography — Font Families */
  --font-sf-pro-text: 'SF Pro Text', 'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-sf-pro-display: 'SF Pro Display', 'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-utility-nav: 12px;
  --leading-utility-nav: 1.33;
  --tracking-utility-nav: -0.12px;
  --text-body: 14px;
  --leading-body: 1.29;
  --tracking-body: -0.224px;
  --text-body-strong: 14px;
  --leading-body-strong: 1.29;
  --tracking-body-strong: -0.224px;
  --text-section-nav: 17px;
  --leading-section-nav: 1.47;
  --tracking-section-nav: -0.374px;
  --text-product-label: 19px;
  --leading-product-label: 1.21;
  --tracking-product-label: 0.228px;
  --text-feature-stat: 28px;
  --leading-feature-stat: 1.04;
  --tracking-feature-stat: 0.196px;
  --text-hero-product-name: 32px;
  --leading-hero-product-name: 1.13;
  --tracking-hero-product-name: 0.128px;
  --text-display: 80px;
  --leading-display: 1.08;
  --tracking-display: -1.2px;
  --text-display-xl: 96px;
  --leading-display-xl: 1.08;
  --tracking-display-xl: -1.44px;

  /* Typography — Weights */
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;

  /* Spacing */
  --spacing-4: 4px;
  --spacing-6: 6px;
  --spacing-7: 7px;
  --spacing-8: 8px;
  --spacing-10: 10px;
  --spacing-12: 12px;
  --spacing-14: 14px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-48: 48px;
  --spacing-90: 90px;
  --spacing-144: 144px;
  --spacing-210: 210px;

  /* Layout */
  --section-gap: 24px;
  --card-padding: 16px;
  --element-gap: 4px;

  /* Border Radius */
  --radius-md: 4px;
  --radius-lg: 10px;
  --radius-2xl: 20px;
  --radius-3xl: 28px;
  --radius-3xl-2: 32px;
  --radius-3xl-3: 36px;
  --radius-full: 120px;
  --radius-full-2: 170px;
  --radius-full-3: 980px;
  --radius-full-4: 999px;
  --radius-full-5: 9999px;

  /* Named Radii */
  --radius-cards: 28px;
  --radius-links: 10px;
  --radius-pills: 9999px;
  --radius-images: 28px;
  --radius-inputs: 980px;
  --radius-buttons: 170px;
  --radius-navigation: 20px;
  --radius-compactbuttons: 36px;

  /* Shadows (Keylines Only) */
  --shadow-subtle: rgb(40, 40, 40) 0px 0px 0px 1px;
  --shadow-subtle-2: rgb(110, 110, 115) 0px 0px 0px 1px;

  /* Surfaces */
  --surface-obsidian-stage: #000000;
  --surface-graphite-chrome: #0e0e0e;
  --surface-carbon-panel: #1d1d1f;
  --surface-white-comparison: #ffffff;
}

.tabular-price,
.tabular-spec {
  font-variant-numeric: tabular-nums;
}
```

### Tailwind v4

```css
@theme {
  /* Colors */
  --color-obsidian: #000000;
  --color-graphite: #0e0e0e;
  --color-carbon: #1d1d1f;
  --color-steel: #333336;
  --color-slate: #6e6e73;
  --color-ash: #86868b;
  --color-porcelain: #f5f5f7;
  --color-white: #ffffff;
  --color-apple-blue: #0071e3;
  --color-electric-link: #2997ff;
  --color-cobalt-link: #0066cc;
  --color-copper-new: #b64400;
  --color-optical-yellow: #ffd500;

  /* Typography */
  --font-sf-pro-text: 'SF Pro Text', 'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-sf-pro-display: 'SF Pro Display', 'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-utility-nav: 12px;
  --leading-utility-nav: 1.33;
  --tracking-utility-nav: -0.12px;
  --text-body: 14px;
  --leading-body: 1.29;
  --tracking-body: -0.224px;
  --text-body-strong: 14px;
  --leading-body-strong: 1.29;
  --tracking-body-strong: -0.224px;
  --text-section-nav: 17px;
  --leading-section-nav: 1.47;
  --tracking-section-nav: -0.374px;
  --text-product-label: 19px;
  --leading-product-label: 1.21;
  --tracking-product-label: 0.228px;
  --text-feature-stat: 28px;
  --leading-feature-stat: 1.04;
  --tracking-feature-stat: 0.196px;
  --text-hero-product-name: 32px;
  --leading-hero-product-name: 1.13;
  --tracking-hero-product-name: 0.128px;
  --text-display: 80px;
  --leading-display: 1.08;
  --tracking-display: -1.2px;
  --text-display-xl: 96px;
  --leading-display-xl: 1.08;
  --tracking-display-xl: -1.44px;

  /* Spacing */
  --spacing-4: 4px;
  --spacing-6: 6px;
  --spacing-7: 7px;
  --spacing-8: 8px;
  --spacing-10: 10px;
  --spacing-12: 12px;
  --spacing-14: 14px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-28: 28px;
  --spacing-32: 32px;
  --spacing-48: 48px;
  --spacing-90: 90px;
  --spacing-144: 144px;
  --spacing-210: 210px;

  /* Border Radius */
  --radius-md: 4px;
  --radius-lg: 10px;
  --radius-2xl: 20px;
  --radius-3xl: 28px;
  --radius-3xl-2: 32px;
  --radius-3xl-3: 36px;
  --radius-full: 120px;
  --radius-full-2: 170px;
  --radius-full-3: 980px;
  --radius-full-4: 999px;
  --radius-full-5: 9999px;

  /* Shadows (Keylines Only) */
  --shadow-subtle: rgb(40, 40, 40) 0px 0px 0px 1px;
  --shadow-subtle-2: rgb(110, 110, 115) 0px 0px 0px 1px;
}
```