# Roomora — Design System (DS v2, canonical since Task 013)

> Typed tokens: `src/design-system/tokens.ts` · Tailwind theme:
> `tailwind.config.js` · CSS vars: `:root` in `src/index.css`.
> **Keep all three in sync.** Palette adopted from the Task 011 UI
> refinement (moh @theme) and translated to Tailwind v3 in Task 013.
> Execution stages: `docs/INTEGRATION-EXECUTION-PLAN.md` (S0 tokens →
> S3 component migration → S4 primitives).

## 1. Colour (canonical)

| Token | Hex | Tailwind (v3) | CSS var | Use |
|---|---|---|---|---|
| Canvas (cream) | `#f8f6f2` | `bg-canvas` | `--color-canvas` | app background |
| Surface (white) | `#ffffff` | `bg-surface` | `--color-surface` | panels/cards |
| Surface subtle | `#f2efe9` | `bg-surface-subtle` | `--color-surface-subtle` | wells, chips |
| Surface muted | `#ebe6dd` | `bg-surface-muted` | `--color-surface-muted` | pressed wells |
| Border | `#e3ddd2` | `border-line` | `--color-line` | dividers (moh called it `border`) |
| Border strong | `#cfc6b8` | `border-line-strong` | `--color-line-strong` | emphasized dividers |
| Accent (turquoise) | `#1b5c63` | `bg-accent` / `text-accent` | `--color-accent` | primary actions, active states |
| Accent hover | `#154a50` | `accent-hover` | `--color-accent-hover` | primary hover |
| Accent soft | `#e6f0f1` | `bg-accent-soft` | `--color-accent-soft` | selected wells |
| Accent border | `#b6d0d3` | `border-accent-border` | `--color-accent-border` | accent outlines |
| Terra (secondary) | `#b56d45` | `text-terra` | `--color-terra` | sparing highlights only |
| Ink primary | `#1e1c19` | `text-inkWarm` | `--color-ink-warm` | headings/body on cream |
| Ink secondary | `#5a554d` | `text-inkWarm-secondary` | `--color-ink-warm-secondary` | secondary text |
| Ink muted | `#847d73` | `text-inkWarm-muted` | `--color-ink-warm-muted` | hints/microcopy |

Semantic: success `#2a6f4e`/`#e7f3ec`, warning `#8a560e`/`#fbf2e1`,
danger `#a63d35`/`#f9eae8` (soft surfaces behind banners/toasts).

## 2. Typography, spacing, radius, shadow

- Family: **Vazirmatn** (`'Vazirmatn', Tahoma, system-ui, sans-serif`),
  Google Fonts in `index.html`. Scale: labels 12px · hints 11px · body
  13–14px · section titles 14px bold · brand 16px extrabold. Persian
  digits via `faNum`/`faDigits`; `tabular-nums` for readouts.
- Spacing (4px base): panel padding 16, section stack 16, gaps 8–12.
- Radius: `sm 8 · md 12 · lg 16 · xl 22` (DS v2; note legacy `rounded-xl`
  is still 14px until S3 — check before relying on it).
- Shadows (warm): `shadow-warm-xs/sm/md/lg/panel` in Tailwind,
  `SHADOW.*` in tokens — use warm rgba(30,28,25,*) surfaces, never pure
  black glows on cream.
- Layout: sidebar 350px on `lg+` (RTL start = right), viewport 46vh mobile.

## 3. Components

Current canonical primitives live in `src/components/ui.tsx` (dark legacy
styling until S3). In **S4** the Task 011 kit (Button, Card, Modal,
Toast, Slider, Swatch, SegmentedControl, states…) is ported onto these
tokens as the DS v2 primitive set — see execution plan S4 port checklist
(v3 class names, no store imports inside primitives, every button works,
focus-visible uses `--color-accent`).

## 4. RTL conventions

- `lang="fa" dir="rtl"`. Prefer logical utilities (`ms/me/ps/pe`,
  `start/end`); physical only where visuals require (toggle knob).
- Sliders wrapped `dir="ltr"` so drag matches the 3D world; labels RTL.
- Numbers/dates only via `src/lib/utils.ts` Persian helpers.

## 5. Migration mapping (legacy dark → DS v2, used by stage S3)

| Legacy (Task 001/009) | DS v2 replacement |
|---|---|
| `bg-ink-900` (app bg) | `bg-canvas` |
| `bg-ink-800` (panels) | `bg-surface` |
| `bg-ink-700/600` (wells/borders) | `bg-surface-subtle` / `border-line` |
| `text-slate-100/200` | `text-inkWarm` |
| `text-slate-300/400/500` | `text-inkWarm-secondary` (`-muted` reserved for non-essential microcopy; S3 decision for AA contrast) |
| `bg-roomora-500→600` gradient (primary) | `bg-accent` → `hover:bg-accent-hover` |
| `text-roomora-400`, slider thumb | `text-accent` |
| danger/success/warning banners (slate-tinted) | SEMANTIC soft pairs above |
| `shadow-panel` (black) | `shadow-warm-panel` |

Legacy colours stay defined in `tailwind.config.js` until S3's last
commit removes them; new code must use DS v2 classes only.
