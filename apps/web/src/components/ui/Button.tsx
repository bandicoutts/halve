"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "butter" | "sage" | "clay";
  size?: "md" | "sm";
  full?: boolean;
  /** Renders as a Next Link for actions that navigate. */
  href?: string | undefined;
  children: ReactNode;
}

export function Button({
  variant = "default",
  size = "md",
  full,
  href,
  children,
  className,
  style,
  disabled,
  ...rest
}: ButtonProps) {
  const classes = [
    "btn",
    variant === "butter" && "btn-butter",
    variant === "sage" && "btn-sage",
    variant === "clay" && "btn-clay",
    size === "sm" && "btn-sm",
    full && "btn-full",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const fullStyle: React.CSSProperties | undefined = full ? { width: "100%", ...style } : style;

  if (href) {
    return (
      <Link
        href={href}
        className={classes}
        style={fullStyle}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={(event) => {
          if (disabled) event.preventDefault();
        }}
      >
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} style={fullStyle} disabled={disabled} {...rest}>
      {children}
    </button>
  );
}
