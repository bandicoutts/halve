"use client";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { Button } from "@/components/ui/Button";
import { Colophon } from "@/components/ui/Colophon";
import { formatDateLabel } from "@/lib/local-date";
import type { UserStats } from "@/app/stats/page";

const DIST_LABELS = ["<2m", "2–3", "3–4", "4–5", "5–6", "6m+"];
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_MS = 86_400_000;

function fmtSecs(s: number | null): string {
  if (s == null) return "—";
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Full solve-history heatmap — one column per week (Mon–Sun rows), clay for
 *  solved days, a sage ring for today. Generated from the same solves as the
 *  archive; tracks share the month-label grid so labels stay aligned. */
function SolveHeatmap({
  historyStart,
  today,
  solvedDates,
}: {
  historyStart: string;
  today: string;
  solvedDates: string[];
}) {
  const solved = new Set(solvedDates);
  const start = new Date(`${historyStart}T00:00:00Z`);
  const end = new Date(`${today}T00:00:00Z`);
  const lead = (start.getUTCDay() + 6) % 7;
  const totalDays = Math.round((end.getTime() - start.getTime()) / DAY_MS) + 1;
  const weeks = Math.ceil((lead + totalDays) / 7);
  const tracks = `repeat(${weeks}, minmax(0, var(--hm-cell-max)))`;

  const cells: React.ReactNode[] = [];
  for (let i = 0; i < lead; i++) {
    cells.push(<span key={`lead-${i}`} className="hm-cell blank" />);
  }
  const monthLabels: { label: string; col: number }[] = [];
  let solvedCount = 0;

  for (let i = 0; i < totalDays; i++) {
    const d = new Date(start.getTime() + i * DAY_MS);
    const key = isoDate(d);
    const isSolved = solved.has(key);
    if (isSolved) solvedCount++;
    const isToday = key === today;
    const day = d.getUTCDate();
    const month = d.getUTCMonth();
    if (day === 1) {
      const col = Math.floor((lead + i) / 7) + 1;
      if (isColumnFree(monthLabels, col)) {
        monthLabels.push({ label: MONTH_SHORT[month]!, col });
      }
    }
    const title = `${MONTH_SHORT[month]} ${day} — ${
      isSolved ? "solved" : isToday ? "today, not yet solved" : "not solved"
    }`;
    cells.push(
      <span
        key={key}
        title={title}
        className={`hm-cell${isSolved ? " on" : ""}${isToday ? " today" : ""}`}
      />
    );
  }

  const todaySolved = solved.has(today);
  return (
    <div className="card">
      <div className="heatmap-months" aria-hidden="true" style={{ gridTemplateColumns: tracks }}>
        {monthLabels.map((m) => (
          <span key={`${m.label}-${m.col}`} style={{ gridColumnStart: String(m.col) }}>
            {m.label}
          </span>
        ))}
      </div>
      <div
        className="heatmap"
        role="img"
        aria-label={`Solve history from ${formatDateLabel(historyStart)} to ${formatDateLabel(today)}: ${solvedCount} solved days, today ${todaySolved ? "solved" : "not yet solved"}`}
        style={{ gridTemplateColumns: tracks }}
      >
        {cells}
      </div>
      <div className="hm-legend" aria-hidden="true">
        <span>Less</span>
        <span className="hm-cell" />
        <span className="hm-cell on" />
        <span>More</span>
      </div>
    </div>
  );
}

/** Avoid stacking two month labels in the same week column. */
function isColumnFree(labels: { label: string; col: number }[], col: number): boolean {
  return !labels.some((l) => l.col === col);
}

// ─── Authenticated record ────────────────────────────────────────────────────

function StatsRecord({ stats }: { stats: UserStats }) {
  const maxCount = Math.max(...stats.timeDist, 1);
  const solvedToday = stats.last14Days[stats.last14Days.length - 1] ?? false;

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "var(--paper)" }}>
      <SiteHeader active="stats" isAuthenticated displayName={stats.displayName} />
      <h1 className="sr-only">Statistics</h1>

      <div className="stage wide">
        <div className="stats-head">
          <div className="stats-id">
            <p className="kicker">Playing since {stats.since}</p>
            <h2 className="stats-name" style={{ textTransform: "capitalize" }}>
              {stats.displayName}
            </h2>
          </div>
        </div>

        <section className="record-band" aria-label="Your record">
          <div className="rb-streak">
            <div className="rb-streak-main">
              <span className="big-number tnum">{stats.streak}</span>
              <span className="stat-label">
                Day
                <br />
                streak
              </span>
            </div>
            <p className="rb-note">
              Personal best: {stats.longestStreak} {stats.longestStreak === 1 ? "day" : "days"} ·{" "}
              {solvedToday ? "solved today." : "solve today to keep it going."}
            </p>
          </div>
          <div className="rb-stats">
            <div className="rb-stat">
              <span className="stat-value tnum">{stats.totalSolved}</span>
              <span className="stat-label">Solved</span>
            </div>
            <div className="rb-stat">
              <span className="stat-value tnum">{fmtSecs(stats.bestTimeSecs)}</span>
              <span className="stat-label">Best · no hints</span>
            </div>
            <div className="rb-stat">
              <span className="stat-value tnum">{fmtSecs(stats.avgTimeSecs)}</span>
              <span className="stat-label">Avg · no hints</span>
            </div>
          </div>
        </section>

        <div className="stats-cols">
          <div className="stats-col">
            <div className="col-head">
              <span className="kicker">Solve history</span>
            </div>
            <p className="col-sub">Every day since you started · {stats.since}</p>
            <SolveHeatmap
              historyStart={stats.historyStart}
              today={stats.today}
              solvedDates={stats.solvedDates}
            />
          </div>

          <div className="stats-col">
            <div className="col-head">
              <span className="kicker">Solve times · without hints</span>
            </div>
            <p className="col-sub">
              {stats.timedSolves} timed {stats.timedSolves === 1 ? "solve" : "solves"}
              {stats.hintedSolves > 0 ? ` · ${stats.hintedSolves} with hints excluded` : ""}
            </p>
            <div className="card">
              <div className="dist">
                {stats.timeDist.map((count, i) => (
                  <div key={i} className="dist-row">
                    <span className="dist-label">{DIST_LABELS[i]}</span>
                    <div className="dist-track">
                      <div
                        className={`dist-fill${count ? "" : " zero"}`}
                        style={{ width: count ? `${Math.max(4, (count / maxCount) * 100)}%` : 4 }}
                      />
                    </div>
                    <span className="dist-count">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <Colophon />
      </div>
    </div>
  );
}

// ─── Guest state ──────────────────────────────────────────────────────────────

function StatsGuest() {
  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "var(--paper)" }}>
      <SiteHeader active="stats" />
      <h1 className="sr-only">Statistics</h1>
      <div className="stage wide">
        <div className="msg">
          <p className="kicker">Your record</p>
          <h2 className="msg-title">Save your progress.</h2>
          <p className="msg-body">
            Sign in to save your streak, solve times and puzzle history.
          </p>
          <div className="msg-actions">
            <Button variant="butter" href="/auth">
              Sign in
            </Button>
          </div>
        </div>
        <Colophon />
      </div>
    </div>
  );
}

// ─── Public export ───────────────────────────────────────────────────────────

interface StatsScreenProps {
  stats: UserStats | null;
}

export function StatsScreen({ stats }: StatsScreenProps) {
  return stats ? <StatsRecord stats={stats} /> : <StatsGuest />;
}
