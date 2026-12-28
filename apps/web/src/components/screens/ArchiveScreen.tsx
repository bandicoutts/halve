"use client";
import { useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { Mark } from "@/components/symbols/Mark";
import { Button } from "@/components/ui/Button";
import { formatDateLabel } from "@/lib/local-date";

export interface ArchiveDayEntry {
  id: string;
  date: string;
  day: number;
  dayNo: number;
  difficulty: "easy" | "medium" | "hard";
  isToday: boolean;
  solved: boolean;
  timeMs?: number;
}

export interface ArchiveMonth {
  label: string;
  year: number;
  monthIdx: number;
  days: ArchiveDayEntry[];
}

export interface ArchiveScreenProps {
  months: ArchiveMonth[];
  initialId?: string | undefined;
  today?: string | undefined;
  streak?: number | undefined;
  isAuthenticated?: boolean | undefined;
  displayName?: string | undefined;
}

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"] as const;
const NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

function NavArrow({ dir, disabled, onClick }: { dir: "prev" | "next"; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className="cal-arrow"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      aria-label={dir === "prev" ? "Previous month" : "Next month"}
    >
      {dir === "prev" ? "←" : "→"}
    </button>
  );
}

function DayLink({ entry }: { entry: ArchiveDayEntry }) {
  const dateText = formatDateLabel(entry.date);
  const classes = ["cal-day", entry.solved ? "solved" : "", entry.isToday ? "today" : ""]
    .filter(Boolean)
    .join(" ");
  return (
    <Link
      href={`/play/${entry.date}`}
      className={classes}
      aria-label={`Play ${entry.isToday ? "today" : dateText}, ${entry.difficulty}${entry.solved ? ", solved" : ""}`}
    >
      {entry.day}
    </Link>
  );
}

function EmptyArchive({
  isAuthenticated,
  displayName,
}: {
  isAuthenticated?: boolean | undefined;
  displayName?: string | undefined;
}) {
  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "var(--paper)" }}>
      <SiteHeader active="archive" isAuthenticated={isAuthenticated} displayName={displayName} />
      <div className="stage wide">
        <div className="msg">
          <Mark size={72} decorative style={{ filter: "drop-shadow(0 3px 4px rgba(59,50,44,.25))" }} />
          <p className="kicker">Archive</p>
          <h1 className="msg-title">Puzzle archive.</h1>
          <p className="msg-body">
            Today&rsquo;s puzzle will be the first one here. Solve it to start your archive.
          </p>
          <div className="msg-actions">
            <Button variant="butter" href="/play">
              Play today
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ArchiveScreen({
  months,
  initialId,
  today,
  streak = 0,
  isAuthenticated,
  displayName,
}: ArchiveScreenProps) {
  const initMonthIdx = (() => {
    if (!initialId) return 0;
    const idx = months.findIndex((m) => m.days.some((d) => d.id === initialId));
    return idx >= 0 ? idx : 0;
  })();

  const [monthIdx, setMonthIdx] = useState(initMonthIdx);

  if (months.length === 0) {
    return <EmptyArchive isAuthenticated={isAuthenticated} displayName={displayName} />;
  }

  const month = months[monthIdx]!;
  const atNewest = monthIdx === 0;
  const atOldest = monthIdx === months.length - 1;

  const allDays = months.flatMap((m) => m.days);
  const todaySolved = allDays.some((d) => d.isToday && d.solved);
  const firstNo = allDays.reduce((min, d) => Math.min(min, d.dayNo), allDays[0]?.dayNo ?? 1);
  const lastNo = allDays.reduce((max, d) => Math.max(max, d.dayNo), allDays[0]?.dayNo ?? 1);

  const solvedThisMonth = month.days.filter((d) => d.solved).length;
  const openDays = month.days.filter((d) => !d.solved && !d.isToday);
  const openCount = openDays.length;
  const openWord = NUMBER_WORDS[openCount] ?? String(openCount);
  const openNote =
    openCount === 0
      ? null
      : openCount === 1
        ? `One day still waiting: the ${ordinal(openDays[0]!.day)}.`
        : `${openWord} days still waiting: the ${openDays
            .map((d) => ordinal(d.day))
            .join(", ")
            .replace(/, ([^,]*)$/, " and $1")}.`;

  // Build the full calendar grid for the visible month, Monday-first.
  const offset = (new Date(month.year, month.monthIdx, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(month.year, month.monthIdx + 1, 0).getDate();
  const entryByDay = new Map(month.days.map((d) => [d.day, d]));
  const todayDate = today ? new Date(`${today}T00:00:00Z`) : null;
  const isCurrentMonth =
    todayDate !== null &&
    todayDate.getUTCFullYear() === month.year &&
    todayDate.getUTCMonth() === month.monthIdx;
  const todayDay = todayDate?.getUTCDate();

  const cells: React.ReactNode[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const entry = entryByDay.get(d);
    if (entry) {
      cells.push(<DayLink key={entry.id} entry={entry} />);
    } else if (isCurrentMonth && todayDay !== undefined && d > todayDay) {
      cells.push(
        <span key={`future-${d}`} className="cal-day future" aria-hidden="true">
          {d}
        </span>
      );
    } else {
      cells.push(<span key={`blank-${d}`} className="cal-day blank" aria-hidden="true" />);
    }
  }

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "var(--paper)" }}>
      <SiteHeader active="archive" isAuthenticated={isAuthenticated} displayName={displayName} />
      <h1 className="sr-only">Archive</h1>

      <div className="stage wide">
        <div className="archive-head">
          <p className="kicker">
            Daily puzzles · No.&nbsp;{firstNo}–{lastNo}
          </p>
          <h2 className="archive-title">Puzzle archive.</h2>
          <p className="archive-intro">
            Play a puzzle from any day. Revisit one you solved or try one you missed.
          </p>
          <div className="legend">
            <span className="legend-item">
              <span className="legend-dot solved" />
              <span>Solved</span>
            </span>
            <span className="legend-item">
              <span className="legend-dot open" />
              <span>Unsolved · ready to play</span>
            </span>
            <span className="legend-item">
              <span className="legend-dot today" />
              <span>Today&rsquo;s puzzle</span>
            </span>
          </div>
        </div>

        <div className="archive-cols">
          <div className="card archive-cal">
            <div className="cal-head">
              <h3 className="cal-title">{month.label}</h3>
              <div className="cal-nav">
                <NavArrow dir="prev" disabled={atOldest} onClick={() => setMonthIdx((i) => i + 1)} />
                <NavArrow dir="next" disabled={atNewest} onClick={() => setMonthIdx((i) => i - 1)} />
              </div>
            </div>
            <div className="cal-weekdays" aria-hidden="true">
              {WEEKDAYS.map((w, i) => (
                <span key={i}>{w}</span>
              ))}
            </div>
            <div className="cal-grid">
              {Array.from({ length: offset }, (_, i) => (
                <span key={`lead-${i}`} className="cal-day blank" aria-hidden="true" />
              ))}
              {cells}
            </div>
          </div>

          <aside className="archive-side">
            <div className="card">
              <p className="kicker">{month.label.split(" ")[0]} at a glance</p>
              <div className="glance-rows">
                <div className="glance-row">
                  <span className="stat-value tnum">{solvedThisMonth}</span>
                  <span className="stat-label">Solved this month</span>
                </div>
                <div className="glance-row">
                  <span className="stat-value tnum">{streak}</span>
                  <span className="stat-label">Day streak</span>
                </div>
                <div className="glance-row">
                  <span className="stat-value tnum">{openCount}</span>
                  <span className="stat-label">Still open</span>
                </div>
              </div>
              <Button variant="butter" href="/play">
                {todaySolved ? "Review today’s solve" : "Jump to today"}
              </Button>
            </div>
            {openNote && (
              <p style={{ margin: 0, fontSize: 13, color: "var(--ink-3)" }}>{openNote}</p>
            )}
          </aside>
        </div>

      </div>
    </div>
  );
}
