"use client";

interface MarkProps {
  size?: number;
  style?: React.CSSProperties;
  decorative?: boolean;
}

/**
 * Halve logo — LOCKED split square: the board itself, halved. A clay tile
 * with a cream cross, a sage tile with a cream ring, an 8-unit cut between
 * them. At favicon size (16–24px) it simplifies to the two solid tile halves.
 */
export function Mark({ size = 36, style, decorative = false }: MarkProps) {
  const simple = size <= 24;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-label={decorative ? undefined : "Halve"}
      aria-hidden={decorative || undefined}
      role={decorative ? undefined : "img"}
      focusable="false"
      style={style}
    >
      <path d="M20 8 H46 V92 H20 Q8 92 8 80 V20 Q8 8 20 8 Z" fill="var(--clay)" />
      {!simple && (
        <g stroke="var(--surface)" strokeWidth="9" strokeLinecap="round">
          <path d="M18 41 L36 59" />
          <path d="M36 41 L18 59" />
        </g>
      )}
      <path d="M54 8 H80 Q92 8 92 20 V80 Q92 92 80 92 H54 Z" fill="var(--sage)" />
      {!simple && (
        <circle cx="73" cy="50" r="12" fill="none" stroke="var(--surface)" strokeWidth="9" />
      )}
    </svg>
  );
}
