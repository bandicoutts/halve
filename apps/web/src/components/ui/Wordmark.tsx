import Link from "next/link";
import { Mark } from "@/components/symbols/Mark";

/** The split-square logo + lowercase wordmark, linking home. */
export function Wordmark({
  size = 44,
  href = "/",
  small = false,
}: {
  size?: number;
  href?: string | null;
  small?: boolean;
}) {
  const inner = (
    <>
      <Mark size={size} decorative style={{ filter: "drop-shadow(0 3px 4px rgba(59,50,44,.25))" }} />
      <span className={`wordmark${small ? " sm" : ""}`}>halve</span>
    </>
  );
  if (!href) return <span className="brand">{inner}</span>;
  return (
    <Link className="brand" href={href} aria-label="Halve home">
      {inner}
    </Link>
  );
}
