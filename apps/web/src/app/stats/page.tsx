import { createClient } from "@/lib/supabase/server";
import { getLocalToday } from "@/lib/local-date.server";
import { solveDay } from "@/lib/local-date";
import { computeStreak, computeLongestStreak, computeLastDays } from "@/lib/streak";
import { StatsScreen } from "@/components/screens/StatsScreen";

export interface UserStats {
  displayName: string;
  /** e.g. "January 2026" */
  since: string;
  streak: number;
  longestStreak: number;
  totalSolved: number;
  hintedSolves: number;
  timedSolves: number;
  avgTimeSecs: number | null;
  bestTimeSecs: number | null;
  last14Days: boolean[];
  /** Counts per bucket: <2m, 2–3m, 3–4m, 4–5m, 5–6m, 6+m */
  timeDist: number[];
  /** User's local calendar day (YYYY-MM-DD) at render time */
  today: string;
  /** First day of the month the user started (YYYY-MM-01) — heatmap start */
  historyStart: string;
  /** Distinct solved local days (YYYY-MM-DD), for the solve-history heatmap */
  solvedDates: string[];
}

const MS_PER_MIN = 60_000;
const BUCKET_MINS = [2, 3, 4, 5, 6] as const;

function computeTimeDist(durations: number[]): number[] {
  const b = new Array<number>(BUCKET_MINS.length + 1).fill(0);
  for (const ms of durations) {
    const m = ms / MS_PER_MIN;
    const i = BUCKET_MINS.findIndex((boundary) => m < boundary);
    b[i === -1 ? BUCKET_MINS.length : i]!++;
  }
  return b;
}

export default async function StatsPage() {
  let stats: UserStats | null = null;

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const today = await getLocalToday();

      const [{ data: solves }, { data: profile }] = await Promise.all([
        supabase.from("solves").select("solved_at, duration_ms, local_date, used_hint").eq("user_id", user.id).order("solved_at"),
        supabase.from("profiles").select("display_name, created_at").eq("id", user.id).maybeSingle(),
      ]);

      const rows = solves ?? [];
      const days = [...new Set(rows.map(solveDay))];
      const unhintedRows = rows.filter((r) => !r.used_hint);
      const durations = unhintedRows.map((r) => r.duration_ms);
      const avg = durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length / 1000) : null;
      const best = durations.length ? Math.round(Math.min(...durations) / 1000) : null;

      const firstSolveDate = rows[0]?.solved_at
        ? new Date(rows[0].solved_at)
        : new Date(user.created_at);
      const since = firstSolveDate.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
      const historyStart = `${firstSolveDate.getUTCFullYear()}-${String(
        firstSolveDate.getUTCMonth() + 1
      ).padStart(2, "0")}-01`;

      stats = {
        displayName: profile?.display_name ?? user.email?.split("@")[0] ?? "You",
        since,
        streak: computeStreak(days, today),
        longestStreak: computeLongestStreak(days),
        totalSolved: rows.length,
        hintedSolves: rows.length - unhintedRows.length,
        timedSolves: unhintedRows.length,
        avgTimeSecs: avg,
        bestTimeSecs: best,
        last14Days: computeLastDays(days, today, 14),
        timeDist: computeTimeDist(durations),
        today,
        historyStart,
        solvedDates: days,
      };
    }
  } catch {
    // DB unavailable — render guest state
  }

  return <StatsScreen stats={stats} />;
}
