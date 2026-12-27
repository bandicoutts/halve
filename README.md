# Halve

[![web](https://github.com/bandicoutts/halve/actions/workflows/web.yml/badge.svg)](https://github.com/bandicoutts/halve/actions/workflows/web.yml)
[![web e2e](https://github.com/bandicoutts/halve/actions/workflows/web-e2e.yml/badge.svg)](https://github.com/bandicoutts/halve/actions/workflows/web-e2e.yml)
[![validator parity](https://github.com/bandicoutts/halve/actions/workflows/validator-parity.yml/badge.svg)](https://github.com/bandicoutts/halve/actions/workflows/validator-parity.yml)
[![engine sync](https://github.com/bandicoutts/halve/actions/workflows/engine-sync.yml/badge.svg)](https://github.com/bandicoutts/halve/actions/workflows/engine-sync.yml)
[![mobile](https://github.com/bandicoutts/halve/actions/workflows/mobile.yml/badge.svg)](https://github.com/bandicoutts/halve/actions/workflows/mobile.yml)

A premium daily logic puzzle: a 6×6 binary Latin square with one provable solution. Fill every cell with a **clay cross** (X) or a **sage ring** (O) using three deduction-only rules:

- **Balance:** every row and every column has exactly three crosses and three rings.
- **No triples:** no three identical symbols in a row or column.
- **Edge clues:** `=` means adjacent cells match, `≠` means they differ.

Every puzzle has a unique solution reachable by pure deduction, with no guessing required.

**Play at [halve.flynncoutts.com](https://halve.flynncoutts.com).**

![Today's puzzle on the Halve home page](docs/images/halve-home.jpg)

## Highlights

- **Daily puzzle:** one date-seeded 6×6 board a day, from a deterministic `generateDaily(date)` policy shared by every producer.
- **Deduction-only engine:** a pure TypeScript generator, human-style solver, validator, uniqueness checker and difficulty rater.
- **Web app:** daily play, archive calendar, unlimited practice, tutorial, streaks, stats, solve-time distribution, heatmap and spoiler-free share text.
- **Auth and progress:** email magic links and passwords via Supabase, with solves, streaks and profiles stored in Postgres under Row-Level Security.
- **Mobile app:** a Flutter app (iOS + Android) that shares the engine rules, guarded by validator parity tests against the TypeScript engine.
- **Design system:** `@parity/design` owns the Soft toy tokens, shared CSS and brand assets; colors, spacing and type come from tokens rather than component-level values.

## Architecture

| Layer | Technology |
|---|---|
| Web app | Next.js 16 (App Router) + React 19, TypeScript |
| Backend | Supabase Postgres, Auth and Row-Level Security; Edge Function for daily puzzle minting |
| Hosting | Vercel at [halve.flynncoutts.com](https://halve.flynncoutts.com) |
| Puzzle engine | `packages/engine`: dependency-free TypeScript, no DOM |
| Design tokens | `packages/design`: CSS custom properties plus TypeScript/JSON mirrors |
| Mobile | Flutter (`apps/mobile`), iOS and Android |

pnpm workspaces manage the monorepo. The web app depends on `@parity/engine` and `@parity/design`; the engine is also vendored into `supabase/functions/_shared/engine/` for server-side work and kept in sync by `scripts/sync-engine.sh`.

## Project structure

```
apps/
  web/          Next.js 16 web app, route handlers, Playwright E2E and demo recorder
  mobile/       Flutter app for iOS and Android
packages/
  engine/       Generator, solver, validators, uniqueness and difficulty (no deps, no DOM)
  design/       Soft toy design tokens, shared CSS and brand assets
supabase/
  migrations/   Postgres schema and RLS policies
  functions/    Edge Functions, including the daily puzzle generator
  seed.sql      Local development seed
scripts/        Puzzle seeders, validator fixtures, engine sync and demo recorder
docs/           Architecture, game rules, design system, decision log and roadmap
```

## Getting started

### Prerequisites

- Node.js 20 or newer
- pnpm 10 (`corepack enable`)
- Supabase CLI (optional, for a local Supabase stack)
- Flutter 3.x (mobile only)
- ffmpeg (optional, for the portfolio demo recorder)

### Web app

```bash
# 1. Install workspace dependencies
pnpm install

# 2. Add Supabase credentials
cp apps/web/.env.local.example apps/web/.env.local
# Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

# 3. Start the dev server
pnpm --filter @parity/web dev
# http://localhost:3000
```

Local-only extras in `apps/web/.env.local`:

- `SUPABASE_SERVICE_ROLE_KEY` powers the dev-only `/api/dev-login` helper. Never set it in a deployed environment; `/api/dev-login` is disabled outside `NODE_ENV=development` and on non-localhost hosts.
- `DEV_LOGIN_SECRET` and `DEV_TEST_EMAIL` enable the Playwright E2E suite to sign in as an existing test account.

The schema lives in `supabase/migrations/`. Apply it to your Supabase project (or run `supabase start` for a local stack) before playing. After schema changes, regenerate database types with:

```bash
pnpm --filter @parity/web gen:types
```

### Mobile app

```bash
cp apps/mobile/env.json.example apps/mobile/env.json
# Set SUPABASE_URL and SUPABASE_ANON_KEY

pnpm mobile:run
# runs: cd apps/mobile && flutter run --dart-define-from-file=env.json
```

`env.json` is gitignored and must never be committed.

### Seeding puzzles

```bash
pnpm seed-puzzles 2026-01-01 2026-12-31
pnpm seed-practice-pool
```

Both read `apps/web/.env.local` and use `SUPABASE_SERVICE_ROLE_KEY` to upsert into Supabase. Daily seeds and difficulties come from the engine's canonical `generateDaily(date)` policy.

### Demo recorder

```bash
pnpm --filter @parity/engine build
pnpm --filter @parity/web record:demo
```

Records home → Play today → solve today's daily puzzle → win screen with Playwright's screencast recorder and encodes MP4, WebM and a poster with ffmpeg into the gitignored `demo/` folder. Override with `DEMO_URL=...` or `DEMO_DATE=YYYY-MM-DD`.

## Testing and checks

```bash
pnpm typecheck                          # all packages
pnpm test                               # engine + web unit tests
pnpm --filter @parity/web lint
pnpm build                              # engine, design and Next.js production build
pnpm --filter @parity/web test:e2e      # Playwright, needs real Supabase + dev-login vars
pnpm mobile:analyze
pnpm mobile:test
```

`test:e2e` drives a real dev server and Supabase project through the dev-only `/api/dev-login` route. It requires `DEV_LOGIN_SECRET` and `DEV_TEST_EMAIL` in `apps/web/.env.local`; Playwright reuses a running server on port 3000 or starts one itself.

## CI and deployment

| Workflow | What it checks |
|---|---|
| `web` | Typecheck, unit tests and production build for the monorepo |
| `web-e2e` | Playwright E2E suite on pushes to `main` (requires repository secrets matching `.env.local.example`) |
| `validator-parity` | The Dart validator matches the TypeScript engine fixtures |
| `engine-sync` | `supabase/functions/_shared/engine/` does not drift from `packages/engine/dist/` |
| `mobile` | Flutter analyze and test |

Pushes to `main` deploy the web app automatically to Vercel at [halve.flynncoutts.com](https://halve.flynncoutts.com).

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): system overview, data model and request flows
- [`docs/GAME-RULES.md`](docs/GAME-RULES.md): puzzle rules and engine specification
- [`docs/DESIGN.md`](docs/DESIGN.md): Soft toy design system (token map; full prose in [`docs/.impeccable/design-full.md`](docs/.impeccable/design-full.md))
- [`docs/DECISIONS.md`](docs/DECISIONS.md): architectural decision log
- [`docs/ROADMAP.md`](docs/ROADMAP.md): phases and milestone checklist
- [`redesign-27122026/`](redesign-27122026/README.md): approved Soft toy design handoff and mockups

## License

Proprietary. Copyright © 2026 David Coutts. All rights reserved. See [`LICENSE`](LICENSE).
