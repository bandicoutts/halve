---
name: Halve
description: Premium daily logic-puzzle web app — a 6×6 binary Latin-square puzzle rendered as a physical tabletop object on warm paper.
colors:
  paper: "#ECEDE6"
  card: "#F7F6EF"
  surface: "#FAF8F1"
  ink: "#1B1A17"
  ink-soft: "#3B322C"
  ink-2: "#5B584E"
  ink-3: "#8A8578"
  clay: "#C96F4A"
  clay-dark: "#A85A38"
  clay-light: "#E49B77"
  sage: "#7D9B76"
  sage-dark: "#5F7D59"
  sage-light: "#A3BC9A"
  butter: "#F0D48A"
  butter-dark: "#D9B96A"
  butter-given: "#F4E6BC"
  error: "#B3402E"
  focus: "#1B1A17"
  on-clay: "#FFF6EC"
  on-sage: "#FBFDF9"
  btn-base: "#DCD5C6"
  clay-base: "#8A4527"
  sage-base: "#4C6647"
typography:
  display:
    fontFamily: "Fraunces, serif"
    fontSize: "clamp(38px, 6vw, 56px)"
    fontWeight: 600
    lineHeight: 1
    fontVariation: "'SOFT' 100, 'WONK' 1"
  title:
    fontFamily: "Fraunces, serif"
    fontSize: "32px"
    fontWeight: 600
    lineHeight: 1
    fontVariation: "'SOFT' 100, 'WONK' 1"
  body:
    fontFamily: "Karla, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  button:
    fontFamily: "Karla, sans-serif"
    fontSize: "15px"
    fontWeight: 700
  label:
    fontFamily: "Space Mono, monospace"
    fontSize: "11px"
    fontWeight: 700
    letterSpacing: "0.18em"
rounded:
  sm: "12px"
  md: "16px"
  lg: "22px"
  xl: "28px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
  "12": "48px"
  "16": "64px"
components:
  button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "12px 26px"
    height: "48px"
  button-butter:
    backgroundColor: "{colors.butter}"
    textColor: "{colors.ink-soft}"
  button-sage:
    backgroundColor: "{colors.sage-dark}"
    textColor: "{colors.on-sage}"
  button-clay:
    backgroundColor: "{colors.clay-dark}"
    textColor: "{colors.on-clay}"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "6px 14px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "14px 18px"
---

# Design system — Halve

**Direction: Soft toy.** The puzzle as a physical tabletop object — warm paper
ground, a molded tray with inset wells, matte clay and sage pieces, pressable
buttons. Depth lives in the tray, wells, and buttons — never under individual
pieces (pieces rest *in* their wells with a tight 1–2px contact shadow).

This direction replaced the earlier editorial "refined minimalism" world in the
2026-12-27 redesign pass. The approved handoff mockups were removed from the
tree after the port (preserved in git history); `packages/design/styles/tokens.css`
+ `tokens.json` are the single point of change for tokens and shared components.

## Locked decisions

1. **Soft toy direction:** molded tray, inset wells, pressable buttons; depth
   lives in the object, not under individual pieces.
2. **Name stays Halve.**
3. **Symbols: X and O** — a flat matte clay cross (X) and sage ring (O).
4. **Token depth:** tight contact shadow (`drop-shadow(0 2px 1px rgba(59,50,44,.30))`).
5. **Logo: split square** — clay tile with cream cross, sage tile with cream
   ring, separated by an 8-unit "halve cut". At favicon size (16–24px) it
   simplifies to the two solid tile halves.
6. **Palette:** warm clay / sage / butter on paper off-white grounds.
7. **Type:** Fraunces (display, SOFT 100 / WONK 1), Karla (body/UI), Space Mono
   (labels, readouts, timers) — all Google Fonts via `next/font`.
8. **Timer hidden during play**, shown only in the win state.
9. **Navigation:** play screens use a *focused* masthead (brand + exit only, no
   nav mid-solve); all other screens use a *standard* masthead (brand +
   Practice + Archive + account control). Stats lives in the account menu and
   contextual links (win screen, home streak band), never the top nav.
10. **Puzzle identity** (Daily · No. 214 · Medium) sits on a `.puzzle-id` line
    directly above the board on all three play screens.
11. **Breakpoints:** ≤480px mobile, 481–860px tablet, ≥861px desktop.
12. The palette is light-only; the previous dark theme and theme toggle were
    removed with the paper-ground direction.

## Colors

A warm, light-only paper palette: matte clay and sage carry the two symbols on an unpainted paper ground, butter marks givens and the daily object, and error red is reserved for rule violations.

### Primary
- **Clay** (`#C96F4A`, dark `#A85A38`, light `#E49B77`): symbol X (cross) mid-tone; clay-dark is the `=` clue ink and streak pill; clay-light is the symbol gradient top.

### Secondary
- **Sage** (`#7D9B76`, dark `#5F7D59`, light `#A3BC9A`): symbol O (ring) mid-tone; sage-dark is the `≠` clue ink; sage-light is the symbol gradient top.
- **Butter** (`#F0D48A`, dark `#D9B96A`): daily pill, hint button, streak token; butter-dark is the recessed base shadow.
- **Butter Given** (`#F4E6BC`): paper-mixed butter for board given wells only — quieter than full butter so a given-heavy board recedes behind the clay/sage pieces.

### Neutral
- **Paper** (`#ECEDE6`): page ground.
- **Card** (`#F7F6EF`): raised card.
- **Surface** (`#FAF8F1`): the molded object (tray, wells, buttons).
- **Ink** (`#1B1A17`): primary text; focus ring (`focus` is the same warm ink, ≥3:1 on every ground).
- **Ink Soft** (`#3B322C`): object brown, secondary text, and the `rgb(59,50,44)` tint every shadow is built from.
- **Ink 2** (`#5B584E`): tertiary text.
- **Ink 3** (`#8A8578`): labels, hints, placeholders.
- **On Clay / On Sage** (`#FFF6EC` / `#FBFDF9`): text on clay-dark and sage-dark fills.
- **Error** (`#B3402E`): rule violations only — never decoration.
- **Button bases** (`#DCD5C6` default, `#8A4527` clay, `#4C6647` sage): the pressed-in bottom edge of physical buttons.

### Named Rules
**The Two-Symbol Rule.** Clay is always X and sage is always O — never swap or recolour them; the colour cue and the shape cue agree.
**The Error-Only Rule.** Error red (`#B3402E`) marks rule violations only and is never used as decoration.
**The Paper-Only Rule.** The palette is light-only; there is no dark theme in this direction.

## Symbols & logo

- **X (symbol A)** — flat matte clay cross: two rounded rects rotated ±45° on a
  100×100 viewBox.
- **O (symbol B)** — flat matte sage ring: even-odd annulus, outer r=35, inner r=16.
- Both carry the tight contact shadow only when resting in a well.
- **Logo** — split square: left tile `M20 8 H46 V92 H20 Q8 92 8 80 V20 Q8 8 20 8 Z`
  in clay with a cream cross; right tile `M54 8 H80 Q92 8 92 20 V80 Q92 92 80 92 H54 Z`
  in sage with a cream ring. 16–24px variant drops the glyphs.

## Typography

- **Display / wordmark:** Fraunces 600, `font-variation-settings: 'SOFT' 100, 'WONK' 1`.
- **Body / UI / buttons:** Karla 400/700.
- **Labels, data, timers:** Space Mono 400/700, tracked uppercase labels and
  tabular numerals (`.tnum`).
- Fluid display: `--text-3xl: clamp(38px, 6vw, 56px)`, `--text-jumbo: clamp(64px, 12vw, 120px)`.

## Surfaces, radii & depth

- Radii: `12 / 16 / 22 / 28 / 999` (`sm / md / lg / xl / pill`).
- Cards use `--shadow-card`; the molded object (board tray, record band, win
  panel, modal) uses `--shadow-raise`.
- Wells are inset (`--shadow-well`), given wells are butter-given with
  `--shadow-well-given`; error wells get a 3px `--error` outline.
- Buttons are physical: resting `--shadow-btn`, hover lifts 1px, active presses
  down 3px. Finishes: default surface, butter, sage, clay (destructive confirms).
  Restart is a quiet `.ghostlink`, never a loud button.
- Focus rings are `3px solid var(--focus)` with 2–3px offset.

## Shared components

Port lives in `packages/design/styles/tokens.css` (CSS custom properties + shared
classes, imported globally by `apps/web`). Page-layout classes live in
`apps/web/src/app/globals.css`.

Masthead (standard/focused) · puzzle identity line · board tray, wells and edge
bumps · pressable buttons (`btn`, `btn-butter`, `btn-sage`, `btn-clay`, `btn-sm`)
· ghost links and back links · fields with inset inputs, hints and error dots ·
segmented switch · rules modal · status line · win panel / win hero + keepsake
mini-grid · streak band (butter streak token + week dots) · record band · archive
calendar and legend · solve-time distribution · fluid solve-history heatmap ·
practice choice rows · message screen · account menu.

## Responsive

One system on every screen: **≤480px** mobile (single column, tightened masthead),
**481–860px** tablet (two-column layouts stack deliberately, never incidentally),
**≥861px** desktop (two-column layouts side by side). Side panels stretch to
fill their row; heatmap tracks are `minmax(0, var(--hm-cell-max))` and center
when capped.

## Motion

Small interactions 100–150ms; win press-in 300ms with a 30ms per-cell stagger
(`@keyframes press`). Buttons press down physically; solved pieces press into
their wells diagonally. All motion respects `prefers-reduced-motion`, which
tokens.css handles by disabling the press/transition rules.

## Interaction & accessibility invariants

- Tapping a cell cycles **empty → X → O → empty**; givens are read-only.
- Undo, Hint and Restart are available during play; Restart is a quiet
  `.ghostlink`, never a loud button.
- Rule violations are marked live on the offending wells (3px `--error` outline).
- The timer is hidden during play and shown only in the win state.
- The rules modal is reachable from all three play screens.
- The account menu carries Stats and Sign out; Stats never sits in the top nav.
- Warm-ink focus ring (`#1B1A17`, ≥3:1 on every ground), 44px minimum tap
  targets, contrast-checked palette, no emoji as icons.

## Rejected directions (do not revive without a new decision)

- **Broadsheet, Instrument** — rejected as too close to the previous editorial
  look.
- **Nightfall** — dark-first direction; its moon mark was too close to
  LinkedIn's "Tango".
- **Playful** — bright colour-blocking; rejected as the generic first-draft
  "fun" recipe.
- **Riso** — round-two exploration; a Riso print layer was tried inside Soft toy
  and deliberately removed (grain/overprint never touches the 3D surfaces).
- **Highscore, Constructivist** — round-two explorations not selected; Soft toy
  won.

## Reference

- The approved Soft toy handoff mockups and design-system sheet were removed
  from the repo after the port (preserved in git history). The live
  implementation in `apps/web` plus `packages/design` is now the source of truth.
- Older vendored handoffs in `packages/design/handoff/` and
  `packages/design/prototype-v2/` are superseded reference only.
