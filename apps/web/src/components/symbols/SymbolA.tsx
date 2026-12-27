interface SymbolProps {
  size?: number | string;
  style?: React.CSSProperties;
  className?: string;
}

/** Symbol A — the clay cross (X). Flat matte, tight contact shadow applied by its well. */
export function SymbolA({ size, style, className }: SymbolProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ display: "block", ...(size !== undefined ? { width: size, height: size } : null), ...style }}
    >
      <g fill="var(--clay)">
        <rect x="39" y="7" width="22" height="86" rx="11" transform="rotate(45 50 50)" />
        <rect x="39" y="7" width="22" height="86" rx="11" transform="rotate(-45 50 50)" />
      </g>
    </svg>
  );
}
