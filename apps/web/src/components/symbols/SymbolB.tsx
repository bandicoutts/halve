interface SymbolProps {
  size?: number | string;
  style?: React.CSSProperties;
  className?: string;
}

/** Symbol B — the sage ring (O). Flat matte, tight contact shadow applied by its well. */
export function SymbolB({ size, style, className }: SymbolProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ display: "block", ...(size !== undefined ? { width: size, height: size } : null), ...style }}
    >
      <path
        fillRule="evenodd"
        fill="var(--sage)"
        d="M50 15 A35 35 0 1 1 50 85 A35 35 0 1 1 50 15 Z M50 34 A16 16 0 1 0 50 66 A16 16 0 1 0 50 34 Z"
      />
    </svg>
  );
}
