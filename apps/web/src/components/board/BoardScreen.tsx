"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Grid, Puzzle } from "@parity/engine";
import { useGame } from "@/hooks/useGame";
import { useTimer } from "@/hooks/useTimer";
import { useRecordSolve } from "@/hooks/useRecordSolve";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { Board } from "./Board";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { Button } from "@/components/ui/Button";
import { GhostLink } from "@/components/ui/GhostLink";
import { Colophon } from "@/components/ui/Colophon";
import { WinScreen } from "@/components/screens/WinScreen";
import { RulesModal } from "@/components/screens/RulesModal";
import { freshPracticeSlot } from "@/lib/practice-slot";
import { formatDateLabel } from "@/lib/local-date";
import { formatDuration } from "@/lib/format";

// Visually hidden but available to screen readers (for aria-live regions).
const srOnly: React.CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
};

export interface BoardScreenProps {
  puzzle: Puzzle;
  /** DB row id — used to record solves */
  puzzleId?: string | undefined;
  /** Day number shown in the puzzle identity line and on the win screen */
  dayNo?: number | undefined;
  /** ISO date string (YYYY-MM-DD) for the keepsake card */
  date?: string | undefined;
  /** Drives win screen variant and streak fetch */
  kind?: "daily" | "archive" | "practice" | undefined;
  /** Back navigation — defaults to "/" */
  backHref?: string | undefined;
  /** True when DB was unavailable and a generated fallback is being played */
  isOffline?: boolean | undefined;
  /** Duration (ms) of an existing solve for this puzzle by the signed-in user —
   *  when set, the board mounts already solved (review mode) instead of playable. */
  initialSolveDurationMs?: number | undefined;
  /** Whether an existing solve used a hint, for honest review-time context. */
  initialSolveUsedHint?: boolean | undefined;
  /** Header context for the win overlay. */
  isAuthenticated?: boolean | undefined;
  displayName?: string | undefined;
}

export function BoardScreen({
  puzzle,
  puzzleId,
  dayNo,
  date,
  kind = "daily",
  backHref = "/",
  isOffline,
  initialSolveDurationMs,
  initialSolveUsedHint = false,
  isAuthenticated,
  displayName,
}: BoardScreenProps) {
  const alreadySolved = initialSolveDurationMs !== undefined;
  const router = useRouter();
  const [showWin, setShowWin] = useState(false);
  const [winTime, setWinTime] = useState("");
  const [showRules, setShowRules] = useState(false);
  const solveRecorded = useRef(false);
  const cellsRef = useRef<Grid>([]);

  const { cells, errors, solved, canUndo, usedHint, tap, undo, hint, restart } = useGame({
    givens: puzzle.givens,
    solution: puzzle.solution,
    edges: puzzle.edges,
    initialCells: alreadySolved ? puzzle.solution : undefined,
  });

  useEffect(() => {
    cellsRef.current = cells;
  });

  // Timer ticks to feed the Win reveal + solve record — hidden during play.
  const { secsRef, getFormatted } = useTimer(!solved);

  const { recordAndFetch, saveError, streakData } = useRecordSolve({
    puzzleId,
    usedHint,
    kind,
    cellsRef,
    secsRef,
  });

  useEffect(() => {
    if (solved && !showWin) {
      const t = setTimeout(
        () => {
          setWinTime(alreadySolved ? formatDuration(initialSolveDurationMs!) : getFormatted());
          setShowWin(true);
        },
        alreadySolved ? 0 : 900
      );
      return () => clearTimeout(t);
    }
  }, [solved, showWin, alreadySolved, initialSolveDurationMs, getFormatted]);

  useEffect(() => {
    if (!solved || solveRecorded.current || !puzzleId) return;
    solveRecorded.current = true;
    void recordAndFetch();
  }, [solved, puzzleId, recordAndFetch]);

  // Abandon guard — leaving mid-puzzle loses in-progress work.
  const [showAbandonConfirm, setShowAbandonConfirm] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const abandonRef = useFocusTrap<HTMLDivElement>(showAbandonConfirm, () => {
    setShowAbandonConfirm(false);
    setPendingHref(null);
  });

  const interceptHref = useCallback(
    (href: string) => {
      if (canUndo && !solved) {
        setPendingHref(href);
        setShowAbandonConfirm(true);
        return true;
      }
      return false;
    },
    [canUndo, solved]
  );

  const liveMessage = solved
    ? `Puzzle solved in ${getFormatted()}.`
    : errors.size > 0
      ? `${errors.size} cell${errors.size === 1 ? "" : "s"} in conflict.`
      : "";

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key === "z") {
        if (canUndo && !solved) {
          e.preventDefault();
          undo();
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canUndo, solved, undo]);

  const handleSecondary = useCallback(() => {
    if (kind === "daily") router.push("/");
    else if (kind === "archive") router.push(backHref);
    else router.push(`/practice/play?difficulty=${puzzle.difficulty}&r=${freshPracticeSlot()}`);
  }, [kind, router, backHref, puzzle.difficulty]);

  const handleStats = useCallback(() => router.push("/stats"), [router]);

  const handleClose = useCallback(() => {
    router.push(backHref);
    requestAnimationFrame(() => router.refresh());
  }, [router, backHref]);

  const placed = cells.reduce((n, row) => n + row.filter((v) => v !== null).length, 0);
  const total = puzzle.size * puzzle.size;
  const isFull = placed === total;
  const difficulty = puzzle.difficulty.charAt(0).toUpperCase() + puzzle.difficulty.slice(1);
  const backLabel = kind === "archive" ? "Archive" : kind === "practice" ? "Practice" : "Exit";

  let puzzleIdentity: React.ReactNode;
  if (kind === "archive") {
    puzzleIdentity = (
      <>
        Archive ·{" "}
        {dayNo !== undefined ? (
          <>
            <span className="pi-accent">No.&nbsp;{dayNo}</span> ·{" "}
          </>
        ) : null}
        {date ? `${formatDateLabel(date)} · ` : ""}
        {difficulty}
      </>
    );
  } else if (kind === "practice") {
    puzzleIdentity = (
      <>
        Practice · <span className="pi-accent">{difficulty}</span>
      </>
    );
  } else {
    puzzleIdentity = (
      <>
        Daily ·{" "}
        {dayNo !== undefined ? (
          <>
            <span className="pi-accent">No.&nbsp;{dayNo}</span> ·{" "}
          </>
        ) : null}
        {difficulty}
      </>
    );
  }

  const statusMsg = solved
    ? "Solved!"
    : errors.size > 0
      ? "Oops — some cells break a rule. Check the red outlines!"
      : "";

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "var(--paper)" }}>
      <div role="status" aria-live="polite" style={srOnly}>
        {liveMessage}
      </div>

      <SiteHeader
        focused
        backHref={backHref}
        backLabel={backLabel}
        interceptHref={interceptHref}
      />

      <h1 style={srOnly}>{`${difficulty} puzzle`}</h1>

      {isOffline && (
        <p
          style={{
            margin: "8px auto 0",
            maxWidth: 640,
            padding: "0 16px",
            fontFamily: "var(--font-mono)",
            fontSize: "var(--text-sm)",
            letterSpacing: ".04em",
            color: "var(--ink-2)",
            textAlign: "center",
          }}
        >
          {"Today's puzzle is unavailable. Playing a practice puzzle instead. "}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="ghostlink"
            style={{ padding: 0, fontSize: "inherit", letterSpacing: "inherit" }}
          >
            Retry
          </button>
        </p>
      )}

      <div className="stage">
        <p className="puzzle-id">{puzzleIdentity}</p>

        <div className="board-zone">
          <div className="board-card">
            <Board
              cells={cells}
              givens={puzzle.givens}
              edges={puzzle.edges}
              errors={errors}
              onCellTap={tap}
              readOnly={solved}
              solved={solved}
            />
          </div>
        </div>

        <p className={`status${errors.size > 0 && !solved ? " err" : ""}`} aria-live="polite">
          {statusMsg}
        </p>

        <div className="controls">
          <Button variant="default" onClick={undo} disabled={!canUndo || solved}>
            Undo
          </Button>
          <Button variant="butter" onClick={hint} disabled={solved || isFull}>
            Hint
          </Button>
          <GhostLink onClick={restart} disabled={!canUndo || solved}>
            Restart
          </GhostLink>
        </div>

        <p className="rules-open">
          <GhostLink onClick={() => setShowRules(true)}>How to play</GhostLink>
        </p>

        <Colophon />
      </div>

      {showAbandonConfirm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(27,26,23,.38)",
            zIndex: 60,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
          onClick={() => {
            setShowAbandonConfirm(false);
            setPendingHref(null);
          }}
        >
          <div
            ref={abandonRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="abandon-confirm-title"
            tabIndex={-1}
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: 420,
              width: "100%",
              gap: 20,
              animation: "fadeup 0.3s var(--ease-out) both",
            }}
          >
            <p
              id="abandon-confirm-title"
              className="modal-title"
              style={{ fontSize: 26 }}
            >
              Leave this puzzle?
            </p>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: "var(--ink-2)" }}>
              Your progress on this puzzle won&rsquo;t be saved.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Button
                variant="default"
                full
                onClick={() => {
                  setShowAbandonConfirm(false);
                  setPendingHref(null);
                }}
              >
                Keep playing
              </Button>
              <Button variant="clay" full onClick={() => router.push(pendingHref ?? backHref)}>
                Leave
              </Button>
            </div>
          </div>
        </div>
      )}

      <RulesModal open={showRules} onClose={() => setShowRules(false)} />

      {showWin && (
        <WinScreen
          kind={kind}
          time={winTime}
          solution={puzzle.solution}
          gridSize={puzzle.size}
          dayNo={dayNo}
          date={date}
          difficulty={puzzle.difficulty}
          usedHint={alreadySolved ? initialSolveUsedHint : usedHint}
          streak={streakData?.streak}
          nextIn={streakData?.nextIn}
          isAuthenticated={isAuthenticated}
          displayName={displayName}
          saveError={saveError}
          onRetrySave={() => void recordAndFetch()}
          onClose={handleClose}
          onSecondary={handleSecondary}
          onTertiary={kind === "daily" ? handleStats : undefined}
        />
      )}
    </div>
  );
}
