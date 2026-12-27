/**
 * Records a short portfolio demo of Halve: home -> Play today -> solve today's
 * daily puzzle -> win screen. Uses Playwright's built-in screencast recorder
 * (WebM) with an injected pointer + click ripple, then ffmpeg encodes MP4,
 * WebM and a poster JPEG for the web.
 *
 * Usage (from apps/web):
 *   ./node_modules/.bin/tsx scripts/record-demo.ts
 *
 * Optional env:
 *   DEMO_URL      site to record (default https://halve.flynncoutts.com)
 *   DEMO_DATE     YYYY-MM-DD puzzle day (default: local today)
 *   DEMO_OUT_DIR  output folder (default: <repo>/demo)
 *   DEMO_SKIP_ENCODE=1  keep only the raw WebM
 *
 * Requires ffmpeg on PATH for the final encodes, and a built engine
 * (`pnpm --filter @parity/engine build`) so the daily puzzle can be solved.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
// Relative dist import: @parity/engine is ESM-only and tsx runs this file as CJS.
import { generateDaily } from "../../../packages/engine/dist/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../../..");

const BASE_URL = process.env.DEMO_URL ?? "https://halve.flynncoutts.com";
const DATE = process.env.DEMO_DATE ?? new Date().toLocaleDateString("en-CA");
const OUT_DIR = process.env.DEMO_OUT_DIR ?? path.join(REPO_ROOT, "demo");
const RAW_WEBM = path.join(OUT_DIR, "halve-demo-raw.webm");
const OUT_MP4 = path.join(OUT_DIR, "halve-demo.mp4");
const OUT_WEBM = path.join(OUT_DIR, "halve-demo.webm");
const OUT_POSTER = path.join(OUT_DIR, "halve-demo-poster.jpg");

const VIEWPORT = { width: 1600, height: 900 };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Injected into the page (and on every navigation) to draw a fake cursor. */
function installCursor() {
  const W = window as unknown as {
    __demoCursorPos?: { x: number; y: number };
  };
  if (document.getElementById("__demo-cursor")) return;

  const style = document.createElement("style");
  style.id = "__demo-cursor-style";
  style.textContent = `
    #__demo-cursor {
      position: fixed; left: 0; top: 0; width: 28px; height: 28px;
      z-index: 2147483647; pointer-events: none; opacity: 0;
      transition: opacity .35s ease; will-change: transform;
    }
    #__demo-cursor svg { display: block; width: 28px; height: 28px; }
    #__demo-cursor svg path { filter: drop-shadow(0 2px 3px rgba(27,26,23,.35)); }
    .__demo-ripple {
      position: fixed; width: 18px; height: 18px; margin: -9px 0 0 -9px;
      border-radius: 50%; border: 2px solid rgba(27,26,23,.45);
      background: rgba(240,212,138,.35); z-index: 2147483646;
      pointer-events: none; animation: __demoRipple .45s ease-out forwards;
    }
    @keyframes __demoRipple {
      from { transform: scale(.35); opacity: .65; }
      to   { transform: scale(2.1); opacity: 0; }
    }
  `;
  document.head.appendChild(style);

  const cursor = document.createElement("div");
  cursor.id = "__demo-cursor";
  cursor.innerHTML =
    '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<path d="M3.2 2.4 L3.2 20.2 L8.2 15.4 L11.4 22.2 L14.2 20.9 L11 14.2 L17.6 13.9 Z" ' +
    'fill="#FAF8F1" stroke="#1B1A17" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  // Attach to <html> so React re-renders inside <body> never remove it.
  document.documentElement.appendChild(cursor);

  const pos = W.__demoCursorPos ?? {
    x: Math.round(window.innerWidth * 0.62),
    y: Math.round(window.innerHeight * 0.56),
  };
  W.__demoCursorPos = pos;
  cursor.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
}

async function ensureCursor(page: Page) {
  await page.evaluate(installCursor);
}

async function fadeCursor(page: Page, opacity: 0 | 1) {
  await ensureCursor(page);
  await page.evaluate((value) => {
    const el = document.getElementById("__demo-cursor");
    if (el) el.style.opacity = String(value);
  }, opacity);
}

async function moveCursor(page: Page, x: number, y: number, durationMs = 480) {
  await ensureCursor(page);
  await page.evaluate(
    ({ tx, ty, ms }) =>
      new Promise<void>((resolve) => {
        const W = window as unknown as {
          __demoCursorPos?: { x: number; y: number };
        };
        const el = document.getElementById("__demo-cursor");
        if (!el) return resolve();
        const from = W.__demoCursorPos ?? { x: tx, y: ty };
        const started = performance.now();
        const ease = (t: number) =>
          t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const step = (now: number) => {
          const p = Math.min(1, (now - started) / ms);
          const e = ease(p);
          const nx = from.x + (tx - from.x) * e;
          const ny = from.y + (ty - from.y) * e;
          el.style.transform = `translate(${nx.toFixed(1)}px, ${ny.toFixed(1)}px)`;
          if (p < 1) {
            requestAnimationFrame(step);
          } else {
            W.__demoCursorPos = { x: tx, y: ty };
            resolve();
          }
        };
        requestAnimationFrame(step);
      }),
    { tx: x, ty: y, ms: durationMs }
  );
}

async function ripple(page: Page, x: number, y: number) {
  await page.evaluate(
    ({ cx, cy }) => {
      const r = document.createElement("div");
      r.className = "__demo-ripple";
      r.style.left = `${cx}px`;
      r.style.top = `${cy}px`;
      document.documentElement.appendChild(r);
      window.setTimeout(() => r.remove(), 500);
    },
    { cx: x, cy: y }
  );
}

async function clickAt(page: Page, x: number, y: number) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  void ripple(page, x, y);
  await sleep(75);
  await page.mouse.up();
}

async function centerOf(locator: Locator): Promise<{ x: number; y: number }> {
  await locator.waitFor({ state: "visible" });
  const box = await locator.boundingBox();
  if (!box) throw new Error("Element has no bounding box");
  return {
    x: Math.round(box.x + box.width / 2),
    y: Math.round(box.y + box.height / 2),
  };
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const { puzzle } = generateDaily(DATE);
  const N = puzzle.size;
  console.log(`Recording ${BASE_URL} · daily ${DATE} (${puzzle.difficulty}) -> ${OUT_DIR}`);

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    colorScheme: "light",
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  // tsx/esbuild injects a browser-side `__name` helper into named functions;
  // provide it so functions passed to page.evaluate() can call it.
  const nameShim = "globalThis.__name = globalThis.__name || ((fn) => fn);";
  await page.addInitScript(nameShim);
  await page.addInitScript(installCursor);
  await page.evaluate(nameShim);

  // 1. Home — load first so the recording starts on a settled page (no flash).
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    const W = window as unknown as {
      __demoCursorPos?: { x: number; y: number };
    };
    W.__demoCursorPos = { x: 1040, y: 540 };
  });
  await ensureCursor(page);
  await rmSync(RAW_WEBM, { force: true });
  await page.screencast.start({
    path: RAW_WEBM,
    size: VIEWPORT,
    quality: 90,
  });
  await sleep(250);
  await fadeCursor(page, 1);
  await sleep(1350);

  // 2. Home -> Play today
  const playToday = page.getByRole("link", { name: "Play today" });
  const cta = await centerOf(playToday);
  await moveCursor(page, cta.x, cta.y, 680);
  await sleep(220);
  await clickAt(page, cta.x, cta.y);

  await page.waitForURL("**/play", { timeout: 15000 });
  const grid = page.getByRole("grid");
  await grid.waitFor({ state: "visible", timeout: 15000 });
  await sleep(800);

  // Verify the live board matches the deterministic daily puzzle we solved for.
  const liveGivens = await page.$$eval(".cellwrap", (cells) =>
    cells.map((el) => {
      if (!el.classList.contains("given")) return null;
      const label = el.querySelector("button")?.getAttribute("aria-label") ?? "";
      return label.includes(", cross") ? 0 : label.includes(", ring") ? 1 : null;
    })
  );
  const expectedGivens = puzzle.givens.flat();
  if (
    liveGivens.length !== expectedGivens.length ||
    liveGivens.some((v, i) => v !== expectedGivens[i])
  ) {
    throw new Error(
      `Live board givens for ${DATE} do not match generateDaily(${DATE}). ` +
        `Pass DEMO_DATE=YYYY-MM-DD for another day or DEMO_URL for another site.`
    );
  }

  // 3. Solve all empty cells in reading order. Tap cycles empty -> X -> O.
  const emptyCells: Array<{ r: number; c: number; target: 0 | 1 }> = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (puzzle.givens[r]![c] === null) {
        emptyCells.push({ r, c, target: puzzle.solution[r]![c] as 0 | 1 });
      }
    }
  }
  console.log(`Solving ${emptyCells.length} empty cells`);

  for (const { r, c, target } of emptyCells) {
    const cell = page.locator(
      `[role="gridcell"][data-row="${r}"][data-col="${c}"] button.cell`
    );
    const pos = await centerOf(cell);
    await moveCursor(page, pos.x, pos.y, 460);
    await sleep(110);
    const taps = target === 0 ? 1 : 2;
    for (let t = 0; t < taps; t++) {
      await clickAt(page, pos.x, pos.y);
      await sleep(t < taps - 1 ? 170 : 0);
    }
    await sleep(230);
  }

  // 4. Win screen — hold on the big time + keepsake.
  const win = page.getByRole("dialog", { name: "Puzzle complete" });
  await win.waitFor({ state: "visible", timeout: 5000 });
  await sleep(200);
  await moveCursor(page, 1350, 780, 700);
  await sleep(500);
  await fadeCursor(page, 0);
  await sleep(3400);

  await page.screencast.stop();
  await browser.close();
  console.log(`Raw recording: ${RAW_WEBM}`);

  if (process.env.DEMO_SKIP_ENCODE === "1") return;

  // 5. Web encodes (muted: the demo has no audio track).
  console.log("Encoding MP4, WebM and poster with ffmpeg…");
  const ff = (args: string[]) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args]);
  ff([
    "-i", RAW_WEBM,
    "-vf", "scale=1280:720:flags=lanczos",
    "-c:v", "libx264", "-preset", "slow", "-crf", "22",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an",
    OUT_MP4,
  ]);
  ff([
    "-i", RAW_WEBM,
    "-vf", "scale=1280:720:flags=lanczos",
    "-c:v", "libvpx-vp9", "-crf", "34", "-b:v", "0", "-row-mt", "1", "-an",
    OUT_WEBM,
  ]);
  ff(["-ss", "0.6", "-i", RAW_WEBM, "-frames:v", "1", "-vf", "scale=1280:720:flags=lanczos", "-q:v", "3", OUT_POSTER]);

  console.log(`Done:\n  ${OUT_MP4}\n  ${OUT_WEBM}\n  ${OUT_POSTER}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
