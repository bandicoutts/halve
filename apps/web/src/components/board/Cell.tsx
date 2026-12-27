"use client";
import { memo } from "react";
import type { Cell as CellValue, EdgeKind, EdgeOrientation } from "@parity/engine";
import { SymbolA } from "@/components/symbols/SymbolA";
import { SymbolB } from "@/components/symbols/SymbolB";

interface CellProps {
  value: CellValue;
  isGiven: boolean;
  isError: boolean;
  /** Zero-based grid coordinates, used to build the screen-reader label. */
  rowIndex: number;
  colIndex: number;
  /** Grid size. */
  n: number;
  /** Stable tap handler — Cell calls it with its own coords, keeping the prop
   *  reference stable across renders so React.memo can skip untouched cells. */
  onCellTap?: ((r: number, c: number) => void) | undefined;
  readOnly?: boolean;
  /** Roving-tabindex value: 0 for the active cell, -1 for the rest. */
  tabIndex?: number;
  /** Notifies the grid which cell is focused (keeps roving tabindex in sync). */
  onFocus?: ((r: number, c: number) => void) | undefined;
  /** Edge-constraint phrase appended to the SR label. */
  edgeHint?: string | undefined;
  /** Edge cap owned by this cell (drawn straddling its right/bottom edge). */
  edge?: { kind: EdgeKind; orientation: EdgeOrientation } | undefined;
}

const CAP_GLYPH: Record<EdgeKind, string> = { eq: "=", ne: "≠" };

export const Cell = memo(function Cell({
  value,
  isGiven,
  isError,
  rowIndex,
  colIndex,
  onCellTap,
  readOnly,
  tabIndex,
  onFocus,
  edgeHint,
  edge,
}: CellProps) {
  const symbolLabel = value === 0 ? "cross" : value === 1 ? "ring" : "empty";
  const ariaLabel = [
    `Row ${rowIndex + 1}, column ${colIndex + 1}`,
    symbolLabel,
    isGiven ? "given" : null,
    isError ? "error" : null,
    edgeHint ?? null,
  ]
    .filter(Boolean)
    .join(", ");

  const interactive = !isGiven && !readOnly;

  return (
    <div
      className={`cellwrap${isGiven ? " given" : ""}${isError ? " err" : ""}`}
      style={{ "--i": rowIndex + colIndex } as React.CSSProperties}
    >
      <button
        type="button"
        className="cell"
        onClick={interactive ? () => onCellTap?.(rowIndex, colIndex) : undefined}
        aria-disabled={isGiven || undefined}
        tabIndex={tabIndex}
        onFocus={() => onFocus?.(rowIndex, colIndex)}
        aria-label={ariaLabel}
      >
        {value === 0 ? <SymbolA /> : value === 1 ? <SymbolB /> : null}
      </button>
      {edge && (
        <span
          aria-hidden="true"
          className={`edge ${edge.orientation} ${edge.kind}`}
        >
          {CAP_GLYPH[edge.kind]}
        </span>
      )}
    </div>
  );
});
