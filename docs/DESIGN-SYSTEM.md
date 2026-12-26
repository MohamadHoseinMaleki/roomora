# Roomora — Design System

> **Agent 01 (MHM) · Task 009.** Typed tokens: `src/design-system/tokens.ts`.
> Tailwind theme: `tailwind.config.js`. CSS vars: `:root` in `src/index.css`.
> **Keep all three in sync** — values below are identical in each today.

## 1. Colour

| Token | Hex | Tailwind | CSS var | Use |
|---|---|---|---|---|
| ink-900 | `#0b1220` | `ink-900` | `--color-ink-900` | app background |
| ink-800 | `#111827` | `ink-800` | `--color-ink-800` | panels/header |
| ink-700/600/500/400 | `#1f2937` `#374151` `#4b5563` `#9ca3af` | `ink-*` | — | borders, muted text |
| brand-400 | `#fb923c` | `roomora-400` | `--color-brand-400` | accents, slider thumb |
| brand-500 | `#f97316` | `roomora-500` | `--color-brand-500` | primary buttons/hover base |
| brand-600 | `#ea580c` | `roomora-600` | `--color-brand-600` | primary gradient end |

Semantic: success emerald-500/10 surfaces, warning amber-500/10, danger
red-500/15 (see ProjectPanel banners). Text on ink: slate-100 headings,
slate-300 body, slate-400 hints, slate-500 microcopy.

## 2. Typography

- Family: **Vazirmatn** (`'Vazirmatn', Tahoma, system-ui, sans-serif`), loaded
  in `index.html` (Google Fonts). Numbers in UI readouts: Persian digits via
  `faNum`/`faDigits` (`tabular-nums` class where aligned).
- Scale: labels 12px medium · hints 11px · body 13–14px · section titles
  14px bold · brand 16px extrabold. Line-heights relaxed (leading-5/6) for Persian text.

## 3. Spacing, radius, shadow

- Spacing rhythm (4px base): panel padding 16 (`p-4`), section stack 16
  (`space-y-4`), control gaps 8–12 (`gap-2/3`), chip rows 6.
- Radius: cards/panels 14–20 (`rounded-xl/2xl`), controls 8–12, pills full.
- Shadows: `shadow-panel` for floating viewport chrome, `shadow-soft` for buttons/cards.
- Layout: sidebar 350px on `lg+` (RTL start = right), viewport 46vh on mobile.

## 4. Components (implemented in `src/components/ui.tsx`)

| Primitive | Purpose | Variants |
|---|---|---|
| `Section` | titled panel block (icon + hint) | — |
| `SliderRow` | labelled range + Persian value badge | step/unit |
| `Toggle` | RTL switch row (knob moves left when on) | hint text |
| `MaterialChips` | pill selector for material enums | active = brand fill |
| `ColorSwatches` | swatch grid + custom colour input | active ring + check |
| `SegButtons` | segmented control (room kind) | icon + label |
| `ActionButton` | button | `primary` (brand) · `default` · `danger` · `ghost` |

Rules: every button must work (no decorative controls); focus rings use
brand-400; hover lifts use white/5→10 overlays on ink surfaces; disabled
states reduce opacity — never colour-only meaning.

**Future harvest (Integration Phase 3):** moh's `src/components/ui/*` kit
(Button, Card, Modal, Toast, Empty/Error/Loading states…) ports onto these
tokens as DS v2 — primitives first, shell later (see INTEGRATION-PLAN).

## 5. RTL conventions

- Document: `lang="fa" dir="rtl"`. Use logical Tailwind utilities
  (`ms/me/ps/pe`, `start/end`) for new code; physical `left/right` only
  where the existing visual requires it (toggle knob, viewport chips).
- Sliders are wrapped `dir="ltr"` so drag direction matches the 3D world;
  labels stay RTL. Icons with direction (arrows) must be mirrored thinking.
- Numbers/dates: `faNum`, `faDigits`, `faDate` from `src/lib/utils.ts` —
  never render raw Latin digits in Persian UI chrome.
