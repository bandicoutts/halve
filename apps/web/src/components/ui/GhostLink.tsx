"use client";
import type { ReactNode } from "react";
import Link from "next/link";

interface GhostLinkProps {
  children: ReactNode;
  href?: string | undefined;
  onClick?: (() => void) | undefined;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/** Shared quiet text action — close, back, skip, secondary links. */
export function GhostLink({
  children,
  href,
  onClick,
  type = "button",
  disabled,
  className,
  style,
}: GhostLinkProps) {
  const classes = ["ghostlink", className].filter(Boolean).join(" ");

  if (href) {
    return (
      <Link href={href} className={classes} style={style} aria-disabled={disabled || undefined}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes} style={style}>
      {children}
    </button>
  );
}
