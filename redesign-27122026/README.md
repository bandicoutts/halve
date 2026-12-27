# Halve — "Soft toy" redesign: handoff package

This package contains a complete, locked visual redesign for **Halve**, a published
daily logic puzzle game, built as working HTML mockups plus a shared design-token
system. The job of the receiving agent is to port this direction into the real
codebase. **Start by opening `index.html` in a browser** (fonts load from Google
Fonts, so the first open needs a network connection), then read this file fully
before changing anything.

## Project context

- **Product:** Halve — a daily 6×6 logic puzzle. Live site: https://parity-web-rpwn.vercel.app/
- **Repo (same machine):** `~/Documents/Github/parity` — monorepo with `apps/web`
  (Next.js), `apps/mobile` (Flutter), and `packages/design` (shared tokens).
- **Game rules:** every row and column of the solved 6×6 board contains exactly
  three X and three O; no three identical symbols in a row; `=` / `≠` clues sit on
  the edges between adjacent cells; some cells are given. Tapping a cell cycles
  empty → X → O → empty.
- **Status of this package:** design is *locked* (see below). The mockups are the
  specification — port them faithfully rather than redesigning.

## Locked decisions — do not reopen without checking with the owner

These were decided with the owner across several review rounds. Changing any of
them requires explicit approval.

1. **Direction: "Soft toy."** The puzzle as a physical tabletop object — paper
   ground, molded tray with inset wells, matte clay and sage pieces, pressable
   buttons. Depth lives in the tray, wells, and buttons — *not* under individual
   pieces.
2. **The name stays "Halve."** It is published, and it describes the mechanic:
   every solved row and column splits exactly in half (3 X, 3 O).
3. **Symbols: X and O** — a clay cross and a sage ring, flat matte (no gradients).
   Chosen for maximum shape contrast, touch-distinctness, and zero learning curve.
4. **Token depth: tight contact shadow** (1–2px directly beneath each piece) so
   pieces read as resting *in* their wells, not floating above them.
5. **Logo: split square** — a clay tile with a cream cross and a sage tile with a
   cream ring, separated by a gap (the "halve cut"). Canonical SVG markup is
   documented in `tokens.css` and `tokens.json`. At favicon size (16–24px) it
   simplifies to the two solid tile halves only.
6. **Palette:** warm clay / sage / butter on a paper ground. Exact values and
   roles are in `tokens.json`.
7. **Type:** Fraunces (display, with SOFT/WONK axes), Karla (body), Space Mono
   (labels, readouts, timers) — all Google Fonts.
8. **Timer is hidden during play** and appears only in the win state (matches the
   shipped app).
9. **Navigation:** play screens use a *focused* header (brand + exit only, no nav
   mid-solve); all other screens use a *standard* header (brand + Practice +
   Archive + account control). Stats lives in the account menu plus contextual
   links (win screen, home streak band) — not in the top nav.
10. **Puzzle identity** (Daily · No. 214 · Medium) sits on a mono line directly
    above the board, identically on all three play screens — never in the masthead.
11. **Breakpoints:** ≤480px mobile, 481–860px tablet, ≥861px desktop. Layouts at
    each tier are intentional, not incidental wrapping.

## File inventory

Canonical files (root of this package) — every screen links the shared `tokens.css`:

| File | Screen | App route (apps/web) |
|---|---|---|
| `index.html` | Gallery linking all screens | — (design artifact) |
| `design-system.html` | Component reference: every component, all states, live examples | — (design artifact) |
| `tokens.css` | **Single point of change** — all tokens + shared components | port → `packages/design` |
| `tokens.json` | Same token values as JSON, for the Flutter port | port → `apps/mobile` theme |
| `home.html` | Landing page with streak band + preview board (with live `=`/`≠` clues) | `/` |
| `softpress.html` | **Daily play screen (canonical)** — working board, rules modal | `/play` |
| `win.html` | Win & share state, keepsake grid with staggered press-in | win overlay on `/play` |
| `archive.html` | Archive calendar + "month at a glance" panel | `/archive` |
| `play-date.html` | Past-date play screen (own verified puzzle) | `/play/[date]` |
| `stats.html` | Stats: record band, history heatmap, time distribution | `/stats` |
| `tutorial.html` | Tutorial, four beats, interactive final beat | `/tutorial` |
| `practice.html` | Practice hub (two-column, side panel) | `/practice` |
| `practice-play.html` | Practice play screen (own verified puzzle) | `/practice/play` |
| `auth.html` | Sign-in, email-link/password mode switch | `/auth` |
| `onboarding.html` | Onboarding (display-name counter matches app's 40-char limit) | `/onboarding` |
| `not-found.html` | 404 page | not-found |

`archive/` contains **superseded explorations kept for reference only** — see below.

## Rejected directions (in `archive/`) — do not revive without asking

- `broadsheet.html`, `instrument.html` — rejected as too close to the previous
  look and "blah."
- `nightfall.html` — dark-first direction; rejected because its moon mark was too
  similar to LinkedIn's "Tango."
- `playful.html` — bright color-blocking direction; rejected as the generic
  first-draft "fun" recipe.
- `riso.html`, `softtoy.html`, `highscore.html`, `constructivist.html` — round-two
  explorations. Soft toy won; a Riso print layer was tried merged into Soft toy
  and deliberately removed (grain/overprint never touches the 3D surfaces).

## Real vs. sample data

- The three playable boards (`softpress.html`, `play-date.html`,
  `practice-play.html`) each carry a **real, verified puzzle** — unique solution,
  solvable by pure deduction — embedded in the file's script. Reuse these or
  generate equivalents with the same standard; do not ship unverified puzzles.
- Puzzle numbers (No. 214/213), streaks, stats figures, and timers are **sample
  data**, kept internally consistent across screens (43 solves, best streak 14,
  current streak 12 → 13 after the win screen).
- Auth and onboarding forms are front-end simulations; wire them to the real API.
- Screen copy was pulled from the real repo — e.g. display name max is **40**
  characters, password min is **15**. Trust the mockups' copy over memory.

## Porting notes

1. **Tokens first.** Port `tokens.json` values into `packages/design`, then mirror
   into the Flutter theme. Every mockup screen links `tokens.css`, so a token
   change propagates everywhere — preserve that single-point-of-change property.
2. **Screen by screen.** Use the route mapping table above. `design-system.html`
   documents each shared component (buttons and their states, pills, tray/wells,
   tokens, edge clues, logo, modals, record band, heatmap, calendar) with live
   examples — treat it as the component spec.
3. **Interactions to preserve:** tap-to-cycle (empty→X→O→empty), undo / hint /
   restart (restart is a quiet ghost link, not a loud button), live rule-violation
   marking, hidden timer until win, win state with staggered press-in animation,
   rules modal on all three play screens, account menu with Stats + Sign out.
4. **Responsive behavior:** verify at 375px, 768px, and desktop widths against the
   mockups — the three-tier breakpoint system is deliberate.
5. **Accessibility baked in:** warm-ink focus ring (`#1B1A17`, ≥3:1 on every
   ground), no emoji as icons, contrast-checked palette, 44px minimum tap targets.

## Suggested skills for the receiving agent

- UI implementation: a frontend-design or design-system skill (e.g. `frontend-design`, `impeccable`)
- Design-token extraction/consolidation: `extract`
- Flutter port: `flutter-apply-architecture-best-practices`, `flutter-typeset`, `flutter-build-responsive-layout`
- Implementation discipline: `tdd`
- If reviewing the port against this spec: `review` or `audit`
