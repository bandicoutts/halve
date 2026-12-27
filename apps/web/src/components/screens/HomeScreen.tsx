"use client";
import type { ReactNode } from "react";
import { useState } from "react";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { RulesModal } from "@/components/screens/RulesModal";
import { GhostLink } from "@/components/ui/GhostLink";
import { Button } from "@/components/ui/Button";
import { Colophon } from "@/components/ui/Colophon";
import { SymbolA } from "@/components/symbols/SymbolA";
import { SymbolB } from "@/components/symbols/SymbolB";
import { formatDuration } from "@/lib/format";
import styles from "./HomeScreen.module.css";

// Example board from the approved home mockup (independent of today's puzzle).
const EXAMPLE: (0 | 1 | null)[][] = [
  [0, 1, 1, 0, 0, 1],
  [1, null, 1, 1, null, 0],
  [null, 0, null, null, 1, null],
  [0, null, 1, null, null, 0],
  [null, 1, null, 0, null, 1],
  [0, null, null, null, null, null],
];

const PREVIEW_EDGES: Record<number, { orientation: "h" | "v"; kind: "eq" | "ne" }> = {
  0: { orientation: "h", kind: "ne" },
  3: { orientation: "v", kind: "ne" },
  8: { orientation: "h", kind: "eq" },
};

function PuzzlePreview() {
  let index = 0;
  return (
    <figure className={styles.preview}>
      <div
        className={styles.previewBoard}
        role="img"
        aria-label="Example six by six puzzle with clay crosses, sage rings, empty cells and edge signs"
      >
        {EXAMPLE.flatMap((row, r) =>
          row.map((value, c) => {
            const i = index++;
            const edge = PREVIEW_EDGES[i];
            return (
              <span key={`${r}-${c}`} className={styles.previewCell}>
                {value === 0 ? <SymbolA /> : value === 1 ? <SymbolB /> : null}
                {edge && (
                  <span aria-hidden="true" className={`edge ${edge.orientation} ${edge.kind}`}>
                    {edge.kind === "eq" ? "=" : "≠"}
                  </span>
                )}
              </span>
            );
          })
        )}
      </div>
      <figcaption className={styles.previewCap}>
        <span className="kicker">An example board</span>
        Three crosses. Three rings.
        <br />
        Every row and column.
        <span className={styles.capSigns}>
          Edge signs: <strong className={styles.capEq}>=</strong> same ·{" "}
          <strong className={styles.capNe}>≠</strong> different
        </span>
      </figcaption>
    </figure>
  );
}

interface HomeScreenProps {
  difficulty?: string | undefined;
  puzzleNumber?: number | undefined;
  /** Pre-formatted "today" label, computed server-side from getLocalToday(). */
  todayLabel?: string | undefined;
  fetchError?: boolean | undefined;
  isAuthenticated?: boolean | undefined;
  /** Display name (or email) of the signed-in user — drives the account avatar. */
  displayName?: string | undefined;
  archiveCount?: number | undefined;
  lastDifficulty?: string | undefined;
  /** True once the signed-in user has solved today's puzzle. */
  solvedToday?: boolean | undefined;
  /** Duration (ms) of today's solve, when known. */
  solveDurationMs?: number | undefined;
  /** Streamed server slot: renders StreakBand when user data resolves */
  streakBand?: ReactNode | undefined;
}

export function HomeScreen({
  difficulty,
  puzzleNumber,
  todayLabel,
  fetchError,
  isAuthenticated,
  displayName,
  solvedToday,
  solveDurationMs,
  streakBand,
}: HomeScreenProps) {
  const [showRules, setShowRules] = useState(false);

  const kicker = [todayLabel, difficulty ?? "Medium", puzzleNumber !== undefined ? `No. ${puzzleNumber}` : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className={styles.screen}>
      <SiteHeader isAuthenticated={isAuthenticated} displayName={displayName} />
      <div className="stage wide">
        <section className={styles.hero}>
          <div className={styles.copy}>
            <p className="kicker">{kicker}</p>
            <h1 className={styles.title}>
              Today&rsquo;s
              <br />
              puzzle.
            </h1>
            {fetchError ? (
              <>
                <p className={styles.description}>
                  Today&rsquo;s puzzle is unavailable. Try again shortly.
                </p>
                <div className={styles.actions}>
                  <Button variant="butter" onClick={() => window.location.reload()}>
                    Try again
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p className={styles.description}>
                  {solvedToday
                    ? "You’re done for today. Come back tomorrow for a new puzzle."
                    : "A daily 6×6 puzzle. Balance clay crosses and sage rings, follow the edge clues, and solve it by deduction."}
                </p>
                {solvedToday && (
                  <p className={styles.solved}>
                    {solveDurationMs !== undefined ? (
                      <>
                        Solved today in <span className="tnum">{formatDuration(solveDurationMs)}</span>.
                      </>
                    ) : (
                      "Today’s puzzle is complete."
                    )}
                  </p>
                )}
                <div className={styles.actions}>
                  <Button variant="butter" href="/play">
                    {solvedToday ? "Review your solve" : "Play today"}
                  </Button>
                  <GhostLink onClick={() => setShowRules(true)}>How to play</GhostLink>
                </div>
                {streakBand}
                {isAuthenticated && <GhostLink href="/stats">See your stats →</GhostLink>}
              </>
            )}
          </div>
          <PuzzlePreview />
        </section>
        <Colophon />
      </div>
      <RulesModal open={showRules} onClose={() => setShowRules(false)} />
    </div>
  );
}
