"use client";
import { useState } from "react";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { GhostLink } from "@/components/ui/GhostLink";
import { Button } from "@/components/ui/Button";
import { Colophon } from "@/components/ui/Colophon";
import { SymbolA } from "@/components/symbols/SymbolA";
import { SymbolB } from "@/components/symbols/SymbolB";
import { formatDateLabel } from "@/lib/local-date";
import { shareResult } from "@/lib/share-result";

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** The solved grid, rendered small as a keepsake (clay crosses / sage rings). */
function MiniGrid({ solution, gridSize }: { solution: number[][]; gridSize: number }) {
  const flat = solution.flat();
  return (
    <div
      className="mini-grid"
      role="img"
      aria-label="Your solved grid: six by six crosses and rings"
      style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
    >
      {flat.map((s, i) => (
        <span
          key={`${Math.floor(i / gridSize)}-${i % gridSize}`}
          className="mg-cell"
          style={{ "--i": (i % gridSize) + Math.floor(i / gridSize) } as React.CSSProperties}
        >
          {s === 0 ? <SymbolA /> : <SymbolB />}
        </span>
      ))}
    </div>
  );
}

export interface WinScreenProps {
  kind: "daily" | "archive" | "practice";
  time: string;
  solution: number[][];
  gridSize?: number | undefined;
  dayNo?: number | undefined;
  date?: string | undefined;
  difficulty: string;
  usedHint?: boolean | undefined;
  streak?: number | undefined;
  nextIn?: string | undefined;
  isAuthenticated?: boolean | undefined;
  displayName?: string | undefined;
  /** True when recording the solve failed — shows a retry prompt. */
  saveError?: boolean | undefined;
  /** Re-attempts the solve insert. */
  onRetrySave?: (() => void) | undefined;
  onClose: () => void;
  onSecondary: () => void;
  onTertiary?: (() => void) | undefined;
}

export function WinScreen({
  kind,
  time,
  solution,
  gridSize = 6,
  dayNo,
  date,
  difficulty,
  usedHint = false,
  streak,
  nextIn,
  isAuthenticated,
  displayName,
  saveError,
  onRetrySave,
  onClose,
  onSecondary,
  onTertiary,
}: WinScreenProps) {
  const dialogRef = useFocusTrap<HTMLDivElement>(true, onClose);
  const [sharing, setSharing] = useState(false);
  const [shareMessage, setShareMessage] = useState("");

  const displayDate = date ? formatDateLabel(date) : undefined;

  const kicker =
    kind === "practice"
      ? `Solved · Practice · ${cap(difficulty)}`
      : dayNo !== undefined
        ? kind === "archive"
          ? `Solved · No.\u00a0${dayNo} · Archive`
          : `Solved · No.\u00a0${dayNo}`
        : kind === "archive"
          ? "Solved · Archive"
          : "Solved";

  const metaParts: string[] = [cap(difficulty)];
  if (kind === "practice") {
    metaParts.push("Practice");
  } else {
    if (displayDate) metaParts.push(displayDate);
    if (kind === "archive") metaParts.push("From the archive");
  }
  if (kind === "daily" && streak) metaParts.push(`${streak}-day streak`);
  if (usedHint) metaParts.push("Hints used");
  const metaLine = metaParts.join(" · ");

  const hintNote = usedHint
    ? "Solved with a hint — still counts!"
    : "No hints needed. Nice solving!";

  const secondaryLabel =
    kind === "daily" ? "Back to home" : kind === "archive" ? "Back to archive" : "Another puzzle";

  const cardNo =
    dayNo !== undefined ? `No.\u00a0${dayNo}` : kind === "practice" ? "Practice" : "Archive";

  async function handleShare() {
    if (sharing) return;
    setSharing(true);
    setShareMessage("");
    const streakPart = kind !== "practice" && streak ? ` · streak ${streak}` : "";
    const idPart = kind !== "practice" && dayNo ? `No. ${dayNo} · ` : "";
    const hintPart = usedHint ? " · hints used" : "";
    const text = `Halve ${idPart}${time} · ${cap(difficulty)}${streakPart}${hintPart}\nNo spoilers. Play at halve.flynncoutts.com`;
    const outcome = await shareResult(text, {
      share: navigator.share?.bind(navigator),
      writeText: navigator.clipboard?.writeText.bind(navigator.clipboard),
    });
    setSharing(false);
    setShareMessage(
      {
        shared: "Result shared.",
        copied: "Result copied. Ready to paste.",
        cancelled: "",
        failed: "Couldn’t share your result. Please try again.",
      }[outcome]
    );
  }

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Puzzle complete"
      tabIndex={-1}
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        background: "var(--paper)",
        color: "var(--ink)",
        zIndex: 50,
        overflow: "auto",
      }}
    >
      <SiteHeader compact isAuthenticated={isAuthenticated} displayName={displayName} />

      <section className="win-hero">
        <div className="win-reveal">
          <p className="kicker" style={{ color: "var(--clay-dark)" }}>
            {kicker}
          </p>
          <span className="big-number tnum">{time}</span>
          <p className="win-meta">{metaLine}</p>
          <p className="win-stat">{hintNote}</p>

          {saveError && (
            <div
              role="alert"
              style={{
                padding: "12px 16px",
                background: "var(--card)",
                borderRadius: "var(--radius-md)",
                boxShadow: "var(--shadow-chip)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                fontSize: 14,
                color: "var(--ink-2)",
              }}
            >
              <span>Couldn&apos;t save your result. Check your connection.</span>
              <GhostLink onClick={onRetrySave}>Retry</GhostLink>
            </div>
          )}

          <div className="win-actions">
            <Button variant="butter" onClick={handleShare} disabled={sharing}>
              {sharing ? "Sharing…" : "Share result"}
            </Button>
            <Button variant="default" onClick={onSecondary}>
              {secondaryLabel}
            </Button>
          </div>
          {kind === "daily" && onTertiary && (
            <GhostLink onClick={onTertiary}>See your stats</GhostLink>
          )}

          <p role="status" className="win-status">
            {shareMessage}
          </p>

          {kind === "daily" && nextIn && (
            <p className="countdown">Next puzzle in {nextIn.toUpperCase()}</p>
          )}
        </div>

        <div className="win-keepsake">
          <p className="kicker">Your solve — {cardNo}</p>
          <MiniGrid solution={solution} gridSize={gridSize} />
        </div>
      </section>

      <Colophon />
    </div>
  );
}
