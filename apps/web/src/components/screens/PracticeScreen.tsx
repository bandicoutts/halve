"use client";
import { useRouter } from "next/navigation";
import type { Difficulty } from "@parity/engine";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { Colophon } from "@/components/ui/Colophon";
import { freshPracticeSlot } from "@/lib/practice-slot";

interface Row {
  name: string;
  difficulty: Difficulty;
  desc: string;
}

const ROWS: Row[] = [
  {
    name: "Easy",
    difficulty: "easy",
    desc: "More clues to get you started.",
  },
  {
    name: "Medium",
    difficulty: "medium",
    desc: "Fewer clues. A little more to work out.",
  },
  {
    name: "Hard",
    difficulty: "hard",
    desc: "Fewer clues and trickier deductions.",
  },
];

interface PracticeScreenProps {
  isAuthenticated?: boolean | undefined;
  displayName?: string | undefined;
}

export function PracticeScreen({ isAuthenticated, displayName }: PracticeScreenProps) {
  const router = useRouter();

  // A fresh random slot each time so practice serves a different puzzle per play.
  const start = (d: Difficulty) =>
    router.push(`/practice/play?difficulty=${d}&r=${freshPracticeSlot()}`);

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "var(--paper)" }}>
      <SiteHeader active="practice" isAuthenticated={isAuthenticated} displayName={displayName} />

      <div className="stage wide">
        <div className="practice-head">
          <p className="kicker">Practice · Unlimited</p>
          <h1 className="practice-title">Choose a difficulty.</h1>
          <p className="practice-intro">
            Play as many as you like. Your streak can have the day off.
          </p>
        </div>

        <div className="practice-cols">
          <div className="choice-list practice-list">
            {ROWS.map((row) => (
              <button
                key={row.name}
                type="button"
                onClick={() => start(row.difficulty)}
                className="choice"
              >
                <span className="choice-name">{row.name}</span>
                <span className="choice-desc">{row.desc}</span>
                <span className="choice-action">Play →</span>
              </button>
            ))}
          </div>

          <aside className="practice-side">
            <div className="card">
              <p className="kicker">Good to know</p>
              <p>Every practice puzzle is freshly generated — a different one each time.</p>
              <p>
                Practice solves never touch your streak or stats. Your streak can have the day off.
              </p>
            </div>
          </aside>
        </div>

        <Colophon />
      </div>
    </div>
  );
}
