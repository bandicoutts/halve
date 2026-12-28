import type { CSSProperties, ReactNode } from "react";
import { Mark } from "@/components/symbols/Mark";
import { Colophon } from "@/components/ui/Colophon";
import home from "@/components/screens/HomeScreen.module.css";

/* Skeletons mirror each screen's real layout using the same shared classes
   (stage, masthead, cards, board wells, etc.) and matching block dimensions,
   so the loading state does not jump or switch shape when the content lands. */

const pageStyle: CSSProperties = {
  minHeight: "100dvh",
  display: "flex",
  flexDirection: "column",
  background: "var(--paper)",
};

function Sk({
  w,
  h,
  r = 12,
  delay = 0,
  style,
}: {
  w?: number | string;
  h: number | string;
  r?: number | string;
  delay?: number;
  style?: CSSProperties;
}) {
  return (
    <div
      className="sk"
      style={{
        width: w,
        height: h,
        borderRadius: r,
        animationDelay: delay ? `${delay}s` : undefined,
        flex: "none",
        ...style,
      }}
    />
  );
}

/** Kicker line box: text is 11px with body line-height (≈18px). */
function SkKicker({ w, delay = 0, style }: { w: number | string; delay?: number; style?: CSSProperties }) {
  return (
    <div style={{ display: "flex", alignItems: "center", minHeight: 18, ...style }}>
      <Sk w={w} h={11} delay={delay} />
    </div>
  );
}

/** Multi-line text: one bar per line with the real line-height. */
function SkLines({
  widths,
  lineHeight = 27,
  barHeight = 16,
  delay = 0,
}: {
  widths: (number | string)[];
  lineHeight?: number;
  barHeight?: number;
  delay?: number;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
      {widths.map((w, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", minHeight: lineHeight }}>
          <Sk w={w} h={barHeight} delay={delay + i * 0.04} />
        </div>
      ))}
    </div>
  );
}

function SkHeader({
  compact = false,
  focused = false,
  hideAuth = false,
  signedIn = false,
}: {
  compact?: boolean;
  focused?: boolean;
  hideAuth?: boolean;
  signedIn?: boolean;
}) {
  return (
    <header className="masthead">
      <div className={`masthead-inner${focused ? "" : " wide"}`}>
        <div className="masthead-row">
          <span className="brand" aria-hidden="true">
            <Mark
              size={compact ? 28 : 44}
              decorative
              style={{ filter: "drop-shadow(0 3px 4px rgba(59,50,44,.25))" }}
            />
            <span className={`wordmark${compact ? " sm" : ""}`}>halve</span>
          </span>
          {focused ? (
            <Sk w={58} h={16} delay={0.05} style={{ marginRight: 12 }} />
          ) : (
            <span style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <Sk w={56} h={14} delay={0.05} />
              <Sk w={50} h={14} delay={0.1} />
              {!hideAuth &&
                (signedIn ? (
                  <Sk w={36} h={36} r="50%" delay={0.15} />
                ) : (
                  <Sk w={74} h={36} r={999} delay={0.15} />
                ))}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}

function Frame({
  children,
  srLabel,
  header,
}: {
  children: ReactNode;
  srLabel: string;
  header: ReactNode;
}) {
  return (
    <div style={pageStyle} role="status" aria-busy="true" aria-label={srLabel}>
      {header}
      {children}
    </div>
  );
}

/** The molded tray with 36 empty wells, matching the real play board. */
function BoardWells() {
  return (
    <div className="board-card sk-pulse" aria-hidden="true">
      <div className="board">
        {Array.from({ length: 36 }, (_, i) => (
          <div key={i} className="cellwrap" />
        ))}
      </div>
    </div>
  );
}

export function SkeletonHome() {
  return (
    <div
      className={home.screen}
      role="status"
      aria-busy="true"
      aria-label="Loading today’s puzzle"
    >
      <SkHeader />
      <div className="stage wide" style={{ width: "min(100%, 915px)" }}>
        <section className={home.hero}>
          <div className={home.copy}>
            <SkKicker w={246} />
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <Sk w={270} h={56} r={14} delay={0.06} />
              <Sk w={230} h={56} r={14} delay={0.1} />
            </div>
            <SkLines widths={["96%", "78%"]} lineHeight={26.4} delay={0.16} />
            <div className={home.actions}>
              <Sk w={115} h={48} r={999} delay={0.26} />
              <Sk w={90} h={14} delay={0.3} />
            </div>
          </div>
          <div className={home.preview}>
            <div className={`${home.previewBoard} sk-pulse`} aria-hidden="true">
              {Array.from({ length: 36 }, (_, i) => (
                <span key={i} className={home.previewCell} />
              ))}
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: "100%",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", minHeight: 18, marginBottom: 4 }}>
                <Sk w={104} h={11} delay={0.15} />
              </div>
              <div style={{ display: "flex", alignItems: "center", minHeight: 22 }}>
                <Sk w={168} h={13} delay={0.2} />
              </div>
              <div style={{ display: "flex", alignItems: "center", minHeight: 22 }}>
                <Sk w={156} h={13} delay={0.24} />
              </div>
              <div style={{ display: "flex", alignItems: "center", minHeight: 21, marginTop: 8 }}>
                <Sk w={190} h={11} delay={0.28} />
              </div>
            </div>
          </div>
        </section>
        <Colophon />
      </div>
    </div>
  );
}

export function SkeletonPlay() {
  return (
    <Frame srLabel="Loading the puzzle" header={<SkHeader focused />}>
      <div className="stage" style={{ width: "100%" }}>
        <div
          className="puzzle-id"
          aria-hidden="true"
          style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 20 }}
        >
          <Sk w={196} h={12} />
        </div>
        <div className="board-zone">
          <BoardWells />
        </div>
        <p className="status" aria-hidden="true" />
        <div className="controls">
          <Sk w={87} h={48} r={999} delay={0.18} />
          <Sk w={81} h={48} r={999} delay={0.23} />
          <Sk w={62} h={14} delay={0.28} style={{ margin: "0 8px" }} />
        </div>
        <div
          className="rules-open"
          style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 33 }}
        >
          <Sk w={86} h={14} delay={0.32} />
        </div>
        <Colophon />
      </div>
    </Frame>
  );
}

export function SkeletonArchive() {
  return (
    <Frame srLabel="Loading the archive" header={<SkHeader />}>
      <div className="stage wide" style={{ width: "min(100%, 752px)" }}>
        <div className="archive-head">
          <SkKicker w={190} />
          <Sk w="min(360px, 70%)" h={59} r={14} delay={0.08} />
          <div style={{ width: "min(100%, 440px)" }}>
            <SkLines
              widths={["100%", "30%"]}
              lineHeight={25.6}
              delay={0.14}
            />
          </div>
          <div className="legend" aria-hidden="true">
            {[52, 140, 116].map((w, i) => (
              <span className="legend-item" key={i} style={{ minHeight: 18 }}>
                <Sk w={14} h={14} r="50%" delay={0.2 + i * 0.04} />
                <Sk w={w} h={11} delay={0.22 + i * 0.04} />
              </span>
            ))}
          </div>
        </div>
        <div className="archive-cols">
          <div className="card archive-cal" aria-hidden="true">
            <div className="cal-head">
              <Sk w={140} h={24} r={8} />
              <div className="cal-nav">
                <Sk w={44} h={44} r="50%" delay={0.05} />
                <Sk w={44} h={44} r="50%" delay={0.1} />
              </div>
            </div>
            <div className="cal-weekdays">
              {Array.from({ length: 7 }, (_, i) => (
                <span
                  key={i}
                  style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 18 }}
                >
                  <Sk w={12} h={10} r={4} delay={0.08 + i * 0.01} />
                </span>
              ))}
            </div>
            <div className="cal-grid">
              {Array.from({ length: 35 }, (_, i) => (
                <Sk
                  key={i}
                  w="100%"
                  h="auto"
                  r="50%"
                  delay={0.12 + (i % 7) * 0.015}
                  style={{ aspectRatio: "1" }}
                />
              ))}
            </div>
          </div>
          <aside className="archive-side" aria-hidden="true">
            <div className="card">
              <SkKicker w={122} />
              <div className="glance-rows">
                {[0, 1, 2].map((i) => (
                  <div className="glance-row" key={i} style={{ alignItems: "center" }}>
                    <Sk w={38} h={28} r={8} delay={0.12 + i * 0.04} />
                    <Sk w={104 + i * 14} h={11} delay={0.14 + i * 0.04} />
                  </div>
                ))}
              </div>
              <Sk w={140} h={48} r={999} delay={0.26} />
            </div>
            <div style={{ display: "flex", alignItems: "center", minHeight: 21 }}>
              <Sk w="min(220px, 70%)" h={13} delay={0.3} />
            </div>
          </aside>
        </div>
        <Colophon />
      </div>
    </Frame>
  );
}

export function SkeletonStats() {
  return (
    <Frame srLabel="Loading your statistics" header={<SkHeader />}>
      <div className="stage wide" style={{ width: "100%" }}>
        <div className="stats-head">
          <div className="stats-id">
            <SkKicker w={140} />
            <Sk w={230} h={56} r={14} delay={0.08} />
          </div>
        </div>

        <section className="record-band" aria-hidden="true">
          <div className="rb-streak">
            <div className="rb-streak-main">
              <Sk w={150} h={128} r={18} delay={0.08} />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", alignItems: "center", minHeight: 19 }}>
                  <Sk w={44} h={11} delay={0.12} />
                </div>
                <div style={{ display: "flex", alignItems: "center", minHeight: 19 }}>
                  <Sk w={66} h={11} delay={0.14} />
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", minHeight: 22, width: "100%" }}>
              <Sk w="min(310px, 88%)" h={14} delay={0.18} />
            </div>
          </div>
          <div className="rb-stats">
            {[0, 1, 2].map((i) => (
              <div className="rb-stat" key={i}>
                <div style={{ display: "flex", alignItems: "center", minHeight: 32 }}>
                  <Sk w={62} h={32} r={8} delay={0.14 + i * 0.05} />
                </div>
                <div style={{ display: "flex", alignItems: "center", minHeight: 17 }}>
                  <Sk w={i === 1 ? 92 : 66} h={11} delay={0.16 + i * 0.05} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="stats-cols">
          <div className="stats-col">
            <div className="col-head">
              <SkKicker w={112} />
            </div>
            <div style={{ display: "flex", alignItems: "center", minHeight: 21 }}>
              <Sk w="min(280px, 72%)" h={13} delay={0.06} />
            </div>
            <div className="card" aria-hidden="true">
              <div
                className="heatmap-months"
                style={{ gridTemplateColumns: "repeat(31, minmax(0, 1fr))" }}
              >
                {[1, 7, 12, 17, 22, 27].map((col) => (
                  <span
                    key={col}
                    style={{
                      gridColumnStart: String(col),
                      display: "flex",
                      alignItems: "center",
                      minHeight: 17,
                    }}
                  >
                    <Sk w={26} h={9} r={4} />
                  </span>
                ))}
              </div>
              <div
                className="heatmap"
                style={{ gridTemplateColumns: "repeat(31, minmax(0, 1fr))" }}
              >
                {Array.from({ length: 31 * 7 }, (_, i) => (
                  <span
                    key={i}
                    className="hm-cell sk"
                    style={{ animationDelay: `${(i % 7) * 0.04}s` }}
                  />
                ))}
              </div>
              <div className="hm-legend" aria-hidden="true" style={{ minHeight: 17 }}>
                <Sk w={28} h={9} r={4} />
                <Sk w={11} h={11} r={3} delay={0.05} />
                <Sk w={11} h={11} r={3} delay={0.1} />
                <Sk w={28} h={9} r={4} delay={0.15} />
              </div>
            </div>
          </div>

          <div className="stats-col">
            <div className="col-head">
              <SkKicker w={170} />
            </div>
            <div style={{ display: "flex", alignItems: "center", minHeight: 21 }}>
              <Sk w="min(240px, 65%)" h={13} delay={0.08} />
            </div>
            <div className="card" aria-hidden="true">
              <div className="dist">
                {[46, 78, 96, 62, 36, 18].map((pct, i) => (
                  <div className="dist-row" key={i} style={{ minHeight: 20 }}>
                    <Sk w={30} h={11} r={4} />
                    <div className="dist-track">
                      <Sk w={`${pct}%`} h={12} r={999} delay={0.08 + i * 0.04} style={{ minWidth: 4 }} />
                    </div>
                    <Sk w={16} h={11} r={4} delay={0.1 + i * 0.04} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <Colophon />
      </div>
    </Frame>
  );
}

export function SkeletonPractice() {
  return (
    <Frame srLabel="Loading practice" header={<SkHeader />}>
      <div className="stage wide" style={{ width: "min(100%, 913px)" }}>
        <div className="practice-head">
          <SkKicker w={172} />
          <Sk w="min(440px, 80%)" h={59} r={14} delay={0.08} />
          <div style={{ display: "flex", alignItems: "center", minHeight: 25 }}>
            <Sk w="min(420px, 86%)" h={16} delay={0.14} />
          </div>
        </div>
        <div className="practice-cols">
          <div className="choice-list practice-list" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div
                className="choice"
                key={i}
                style={{ pointerEvents: "none", alignItems: "center", minHeight: 69 }}
              >
                <span className="choice-name" style={{ display: "flex", alignItems: "center" }}>
                  <Sk w={66} h={26} r={8} delay={i * 0.06} />
                </span>
                <span className="choice-desc" style={{ display: "block" }}>
                  <Sk w="86%" h={14} delay={0.05 + i * 0.06} />
                </span>
                <span className="choice-action" style={{ display: "block" }}>
                  <Sk w={46} h={11} r={4} delay={0.1 + i * 0.06} />
                </span>
              </div>
            ))}
          </div>
          <aside className="practice-side" aria-hidden="true">
            <div className="card">
              <SkKicker w={98} />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", alignItems: "center", minHeight: 24 }}>
                  <Sk w="94%" h={14} delay={0.08} />
                </div>
                <div style={{ display: "flex", alignItems: "center", minHeight: 24 }}>
                  <Sk w="74%" h={14} delay={0.12} />
                </div>
                <div style={{ display: "flex", alignItems: "center", minHeight: 24 }}>
                  <Sk w="90%" h={14} delay={0.16} />
                </div>
                <div style={{ display: "flex", alignItems: "center", minHeight: 24 }}>
                  <Sk w="62%" h={14} delay={0.2} />
                </div>
              </div>
            </div>
          </aside>
        </div>
        <Colophon />
      </div>
    </Frame>
  );
}

export function SkeletonTutorial() {
  return (
    <Frame srLabel="Loading the tutorial" header={<SkHeader compact />}>
      <div className="tut-wrap" style={{ width: "min(100%, 1122px)" }}>
        <div className="tut-progress">
          <div className="tut-bars" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={i === 0 ? "now" : undefined} />
            ))}
          </div>
          <SkKicker w={84} />
        </div>

        <section className="tut-beat active" aria-hidden="true">
          <div className="tut-copy">
            <Sk w="min(320px, 78%)" h={50} r={14} />
            <SkLines widths={["100%", "84%"]} lineHeight={27.2} delay={0.08} />
          </div>
          <div className="tut-art">
            <div className="tut-symbol">
              <Sk w={110} h={110} r={28} delay={0.12} />
              <div style={{ display: "flex", alignItems: "center", minHeight: 18 }}>
                <Sk w={86} h={11} delay={0.16} />
              </div>
            </div>
            <div className="tut-symbol">
              <Sk w={110} h={110} r="50%" delay={0.18} />
              <div style={{ display: "flex", alignItems: "center", minHeight: 18 }}>
                <Sk w={80} h={11} delay={0.22} />
              </div>
            </div>
          </div>
        </section>

        <div className="tut-nav" aria-hidden="true">
          <Sk w={86} h={48} r={999} delay={0.24} />
          <Sk w={44} h={14} delay={0.28} />
          <Sk w={106} h={14} delay={0.32} style={{ marginLeft: "auto" }} />
        </div>
        <Colophon />
      </div>
    </Frame>
  );
}

export function SkeletonAuth() {
  return (
    <Frame srLabel="Loading sign in" header={<SkHeader hideAuth />}>
      <div className="auth-split" style={{ flex: 1, width: "min(100%, 895px)" }}>
        <div className="auth-brand" aria-hidden="true">
          <Mark
            size={120}
            decorative
            style={{ filter: "drop-shadow(0 3px 4px rgba(59,50,44,.25))" }}
          />
          <span className="wordmark">halve</span>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <Sk w={158} h={36} r={10} />
            <Sk w={210} h={36} r={10} delay={0.06} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", minHeight: 24 }}>
              <Sk w={320} h={16} delay={0.12} />
            </div>
            <div style={{ display: "flex", alignItems: "center", minHeight: 24 }}>
              <Sk w={268} h={16} delay={0.16} />
            </div>
          </div>
        </div>
        <div className="auth-form" aria-hidden="true">
          <Sk w={198} h={52} r={999} />
          <div>
            <SkKicker w={150} />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 6,
                marginTop: 10,
                marginBottom: 12,
              }}
            >
              <Sk w="94%" h={39} r={10} />
              <Sk w="56%" h={39} r={10} delay={0.04} />
            </div>
            <div style={{ display: "flex", alignItems: "center", minHeight: 26, marginBottom: 20 }}>
              <Sk w="94%" h={16} delay={0.08} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div className="field">
                <div style={{ display: "flex", alignItems: "center", minHeight: 18 }}>
                  <Sk w={38} h={11} />
                </div>
                <Sk w="100%" h={49} r={12} delay={0.12} />
              </div>
              <div className="auth-actions">
                <Sk w={163} h={48} r={999} delay={0.18} />
                <div style={{ display: "flex", alignItems: "center", minHeight: 33 }}>
                  <Sk w={200} h={14} delay={0.22} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Colophon />
    </Frame>
  );
}

export function SkeletonOnboarding() {
  return (
    <Frame srLabel="Loading profile setup" header={<SkHeader compact signedIn />}>
      <div className="ob-wrap" style={{ flex: 1 }}>
        <SkKicker w={105} />
        <Sk w="min(688px, 92%)" h={59} r={14} delay={0.08} />
        <div style={{ width: "min(100%, 418px)" }}>
          <SkLines widths={["100%", "22%"]} lineHeight={25.6} delay={0.14} />
        </div>
        <div className="ob-form" aria-hidden="true">
          <div className="field">
            <div style={{ display: "flex", alignItems: "center", minHeight: 18 }}>
              <Sk w={102} h={11} />
            </div>
            <Sk w="100%" h={49} r={12} delay={0.08} />
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
                minHeight: 18,
              }}
            >
              <Sk w={46} h={11} r={4} delay={0.12} />
            </div>
          </div>
          <div className="ob-actions">
            <Sk w={112} h={48} r={999} delay={0.18} />
            <Sk w={86} h={14} delay={0.22} />
          </div>
        </div>
        <Colophon />
      </div>
    </Frame>
  );
}
