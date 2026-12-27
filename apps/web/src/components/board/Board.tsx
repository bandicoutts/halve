"use client";
import { useCallback, useMemo, useState } from "react";
import type { Edge, EdgeKind, EdgeOrientation, Grid } from "@parity/engine";
import { Cell } from "./Cell";

interface BoardProps {
  cells: Grid;
  givens: Grid;
  edges: Edge[];
  errors: Set<string>;
  onCellTap?: (r: number, c: number) => void;
  readOnly?: boolean;
  /** When true, pieces press into their wells with a staggered diagonal cascade. */
  solved?: boolean;
}

const ARROW_DELTA: Record<string, [number, number]> = {
  ArrowRight: [0, 1],
  ArrowLeft: [0, -1],
  ArrowDown: [1, 0],
  ArrowUp: [-1, 0],
};

export function Board({
  cells,
  givens,
  edges,
  errors,
  onCellTap,
  readOnly = false,
  solved = false,
}: BoardProps) {
  const N = cells.length;
  const [active, setActive] = useState<[number, number]>([0, 0]);
  const onCellFocus = useCallback((r: number, c: number) => setActive([r, c]), []);

  const { edgeCapByCell, edgeHintByCell } = useMemo(() => {
    const caps = new Map<string, { kind: EdgeKind; orientation: EdgeOrientation }>();
    const hints = new Map<string, string>();
    for (const e of edges) {
      const key = `${e.r}-${e.c}`;
      if (!caps.has(key)) caps.set(key, { kind: e.kind, orientation: e.orientation });
      const phrase = `${e.kind === "eq" ? "Same symbol as" : "Opposite symbol to"} the cell ${e.orientation === "h" ? "to the right" : "below"}`;
      const prev = hints.get(key);
      hints.set(key, prev ? `${prev}; ${phrase}` : phrase);
    }
    return { edgeCapByCell: caps, edgeHintByCell: hints };
  }, [edges]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const delta = ARROW_DELTA[e.key];
    if (!delta) return;
    const wrapper = (e.target as HTMLElement).closest("[data-row]");
    if (!wrapper) return;
    const r = parseInt(wrapper.getAttribute("data-row") ?? "0", 10);
    const c = parseInt(wrapper.getAttribute("data-col") ?? "0", 10);
    const nr = Math.min(N - 1, Math.max(0, r + delta[0]));
    const nc = Math.min(N - 1, Math.max(0, c + delta[1]));
    if (nr === r && nc === c) return;
    e.preventDefault();
    setActive([nr, nc]);
    const target = e.currentTarget.querySelector(
      `[data-row="${nr}"][data-col="${nc}"] button`
    ) as HTMLElement | null;
    target?.focus();
  }

  return (
    <div
      role="grid"
      aria-label={`Puzzle grid, ${N} by ${N}`}
      aria-readonly={readOnly || undefined}
      className={`board${solved ? " solved" : ""}`}
      onKeyDown={handleKeyDown}
    >
      {cells.map((row, r) => (
        <div key={r} role="row" style={{ display: "contents" }}>
          {row.map((v, c) => (
            <div
              key={c}
              role="gridcell"
              data-row={r}
              data-col={c}
              style={{ display: "contents" }}
            >
              <Cell
                value={v}
                isGiven={givens[r]![c] !== null}
                isError={errors.has(`${r}-${c}`)}
                rowIndex={r}
                colIndex={c}
                n={N}
                onCellTap={onCellTap}
                readOnly={readOnly}
                tabIndex={r === active[0] && c === active[1] ? 0 : -1}
                onFocus={onCellFocus}
                edgeHint={edgeHintByCell.get(`${r}-${c}`)}
                edge={edgeCapByCell.get(`${r}-${c}`)}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
