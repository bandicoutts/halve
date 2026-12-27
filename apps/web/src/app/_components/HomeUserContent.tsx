import { createClient } from "@/lib/supabase/server";
import { solveDay } from "@/lib/local-date";
import { computeStreak, computeLastDays, offsetDay } from "@/lib/streak";
import { measureServer } from "@/lib/perf.server";

function StreakBand({
  streak,
  last7,
  solvedToday,
}: {
  streak: number;
  last7: boolean[];
  solvedToday?: boolean | undefined;
}) {
  return (
    <div className="streak-band">
      <span className="streak-token tnum">{streak}</span>
      <div className="sb-main">
        <div className="sb-count">Day streak</div>
        <div className="sb-sub">
          {solvedToday ? "Today’s puzzle is done." : "Solve today’s puzzle to keep your streak."}
        </div>
      </div>
      <div className="week-dots" aria-hidden="true">
        {last7.map((on, i) => (
          <span key={`dot-${i}`} className={on ? "on" : undefined} />
        ))}
      </div>
    </div>
  );
}

interface Props {
  /** Authenticated user id, resolved once by the parent (page.tsx). */
  userId: string;
  /** The user's local calendar day, already resolved by the parent. */
  today: string;
  solvedToday?: boolean | undefined;
}

export async function HomeUserContent({ userId, today, solvedToday }: Props) {
  let band: { streak: number; last7: boolean[] } | null = null;
  try {
    const supabase = await measureServer("/", "streak-create-supabase-client", () => createClient());

    const { data } = await measureServer("/", "streak-solves-query", () =>
      supabase
        .from("solves")
        .select("solved_at, local_date")
        .eq("user_id", userId)
        .gte("local_date", offsetDay(today, -60))
        .order("solved_at", { ascending: false })
    );

    const rows = data ?? [];
    const days = [...new Set(rows.map(solveDay))];
    const streak = computeStreak(days, today);
    if (streak <= 0) return null;

    band = { streak, last7: computeLastDays(days, today, 7) };
  } catch {
    return null;
  }
  return band ? <StreakBand streak={band.streak} last7={band.last7} solvedToday={solvedToday} /> : null;
}
