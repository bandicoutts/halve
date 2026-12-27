"use client";
import { useState } from "react";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { Button } from "@/components/ui/Button";
import { GhostLink } from "@/components/ui/GhostLink";
import { Colophon } from "@/components/ui/Colophon";
import { SymbolA } from "@/components/symbols/SymbolA";
import { SymbolB } from "@/components/symbols/SymbolB";

type CellValue = 0 | 1 | null;

function Piece({
  value,
  bad = false,
  button = false,
  onClick,
  label,
}: {
  value: CellValue;
  bad?: boolean;
  button?: boolean;
  onClick?: () => void;
  label?: string;
}) {
  const inner = value === 0 ? <SymbolA /> : value === 1 ? <SymbolB /> : null;
  if (button) {
    return (
      <button
        type="button"
        className={`sc${bad ? " bad" : ""}`}
        onClick={onClick}
        aria-label={label}
      >
        {inner}
      </button>
    );
  }
  return <span className={`sc${bad ? " bad" : ""}`}>{inner}</span>;
}

function BeatOne() {
  return (
    <div className="tut-art">
      <div className="tut-symbol">
        <SymbolA />
        <span className="kicker">Clay cross</span>
      </div>
      <div className="tut-symbol">
        <SymbolB />
        <span className="kicker">Sage ring</span>
      </div>
    </div>
  );
}

function BeatTwo() {
  return (
    <div className="tut-art">
      <div className="pair-demo">
        <div className="strip-block">
          <div className="pair">
            <Piece value={0} />
            <Piece value={0} />
            <span className="edge h eq" aria-hidden="true">
              =
            </span>
          </div>
          <span className="strip-label">= pair matches</span>
        </div>
        <div className="strip-block">
          <div className="pair">
            <Piece value={0} />
            <Piece value={1} />
            <span className="edge h ne" aria-hidden="true">
              ≠
            </span>
          </div>
          <span className="strip-label">≠ pair differs</span>
        </div>
      </div>
    </div>
  );
}

function BeatThree() {
  const balanced: CellValue[] = [0, 1, 1, 0, 1, 0];
  const broken: CellValue[] = [0, 0, 0, 1, 1, 1];
  return (
    <div className="tut-art" style={{ flexDirection: "column", gap: 28 }}>
      <div className="strip-block">
        <div className="strip">
          {balanced.map((v, i) => (
            <Piece key={i} value={v} />
          ))}
        </div>
        <span className="strip-label">Balanced — three of each, no three alike</span>
      </div>
      <div className="strip-block">
        <div className="strip">
          {broken.map((v, i) => (
            <Piece key={i} value={v} bad={i < 3} />
          ))}
        </div>
        <span className="strip-label">Three crosses in a row — not allowed</span>
      </div>
    </div>
  );
}

function BeatFour() {
  const [cells, setCells] = useState<CellValue[]>([null, null, null, null, null, null]);
  const [bad, setBad] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ text: string; tone: "" | "err" | "ok" }>({
    text: "",
    tone: "",
  });
  const [showPlay, setShowPlay] = useState(false);

  function cycle(i: number) {
    setCells((prev) => {
      const next = [...prev];
      const v = next[i];
      next[i] = v === null ? 0 : v === 0 ? 1 : null;
      return next;
    });
    setFeedback({ text: "", tone: "" });
    setBad([]);
    setShowPlay(false);
  }

  function check() {
    const x = cells.filter((v) => v === 0).length;
    const o = cells.filter((v) => v === 1).length;
    const empties = cells.filter((v) => v === null).length;
    const found: number[] = [];
    for (let i = 0; i < 4; i++) {
      if (cells[i] !== null && cells[i] === cells[i + 1] && cells[i] === cells[i + 2]) {
        found.push(i, i + 1, i + 2);
      }
    }
    setBad(found);

    if (empties > 0) {
      setFeedback({
        text: `Every cell needs a piece — ${empties} still empty.`,
        tone: "err",
      });
      setShowPlay(false);
    } else if (found.length > 0) {
      setFeedback({ text: "Three alike in a row — check the red outlines.", tone: "err" });
      setShowPlay(false);
    } else if (x !== 3 || o !== 3) {
      setFeedback({
        text: `Three of each per line — you have ${x} crosses and ${o} rings.`,
        tone: "err",
      });
      setShowPlay(false);
    } else {
      setFeedback({
        text: "That’s a valid line. Nice — you’re ready to play.",
        tone: "ok",
      });
      setShowPlay(true);
    }
  }

  return (
    <div className="tut-art" style={{ flexDirection: "column", gap: 20 }}>
      <div className="strip" role="group" aria-label="Practice row, six cells">
        {cells.map((v, i) => (
          <Piece
            key={i}
            value={v}
            bad={bad.includes(i)}
            button
            onClick={() => cycle(i)}
            label={`Cell ${i + 1}: ${v === null ? "empty" : v === 0 ? "cross" : "ring"}`}
          />
        ))}
      </div>
      <p className={`tut-feedback${feedback.tone ? ` ${feedback.tone}` : ""}`} role="status">
        {feedback.text}
      </p>
      <div className="tut-nav" style={{ justifyContent: "center" }}>
        <Button variant="butter" onClick={check}>
          Check my line
        </Button>
        {showPlay && (
          <Button variant="sage" href="/play">
            Play today&rsquo;s puzzle
          </Button>
        )}
      </div>
    </div>
  );
}

export function TutorialScreen() {
  const [beat, setBeat] = useState(0);

  const title =
    beat === 0
      ? "Two symbols."
      : beat === 1
        ? "Read the signs."
        : beat === 2
          ? "Balance each line."
          : "Your turn.";

  const body =
    beat === 0 ? (
      <>
        Every cell takes one of two marks: a <strong>clay cross</strong> or a{" "}
        <strong>sage ring</strong>. Tap a cell to cycle through cross, ring, and empty.
      </>
    ) : beat === 1 ? (
      <>
        Some edges carry a sign. <strong>=</strong> means the two cells match.{" "}
        <strong>≠</strong> means they differ. Signs are always true.
      </>
    ) : beat === 2 ? (
      <>
        Every row and column has <strong>three crosses and three rings</strong>. You can place
        two alike together, but never three alike consecutively, across or down.
      </>
    ) : (
      <>
        Fill this row: <strong>three crosses, three rings</strong>, no three alike in a row. Tap
        the cells to cycle, then check your line.
      </>
    );

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "var(--paper)" }}>
      <SiteHeader compact />

      <div className="tut-wrap">
        <div className="tut-progress">
          <div className="tut-bars" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={i < beat ? "done" : i === beat ? "now" : undefined} />
            ))}
          </div>
          <span className="kicker">Beat 0{beat + 1} / 04</span>
        </div>

        <section className="tut-beat active">
          <div className="tut-copy">
            <h1 className="tut-title">{title}</h1>
            <p className="tut-body">{body}</p>
          </div>
          {beat === 0 ? (
            <BeatOne />
          ) : beat === 1 ? (
            <BeatTwo />
          ) : beat === 2 ? (
            <BeatThree />
          ) : (
            <BeatFour />
          )}
        </section>

        <div className="tut-nav">
          <Button
            variant="default"
            onClick={() => setBeat((b) => (b === 3 ? 0 : b + 1))}
          >
            {beat === 3 ? "Restart tutorial" : "Next"}
          </Button>
          {beat > 0 && <GhostLink onClick={() => setBeat((b) => Math.max(0, b - 1))}>Back</GhostLink>}
          <GhostLink href="/" style={{ marginLeft: "auto" }}>
            Skip tutorial
          </GhostLink>
        </div>

        <Colophon />
      </div>
    </div>
  );
}
