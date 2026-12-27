"use client";
import Link from "next/link";
import { Mark } from "@/components/symbols/Mark";
import { AccountMenu } from "@/components/ui/AccountMenu";

type NavKey = "practice" | "archive" | "stats";

interface SiteHeaderProps {
  /** Highlights the matching top-nav item (stats highlights inside the account menu). */
  active?: NavKey | undefined;
  isAuthenticated?: boolean | undefined;
  displayName?: string | undefined;
  /** Hide the sign-in / account control while retaining primary navigation. */
  hideAuth?: boolean | undefined;
  /** Focused play-screen header: brand + exit link only. No nav mid-solve. */
  focused?: boolean | undefined;
  /** Compact brand variant (win, tutorial, onboarding). */
  compact?: boolean | undefined;
  backHref?: string | undefined;
  backLabel?: string | undefined;
  /**
   * Optional navigation guard. Return `true` to block the default navigation
   * (e.g. the Play screen intercepts to confirm abandoning an in-progress
   * puzzle). Applies to the brand and the exit link.
   */
  interceptHref?: ((href: string) => boolean) | undefined;
}

const NAV: { key: "practice" | "archive"; label: string; href: string }[] = [
  { key: "practice", label: "Practice", href: "/practice" },
  { key: "archive", label: "Archive", href: "/archive" },
];

export function SiteHeader({
  active,
  isAuthenticated,
  displayName,
  hideAuth,
  focused = false,
  compact = false,
  backHref = "/",
  backLabel = "Exit",
  interceptHref,
}: SiteHeaderProps) {
  function go(href: string) {
    return (e: React.MouseEvent) => {
      if (interceptHref?.(href)) e.preventDefault();
    };
  }

  const brandInner = (
    <>
      <Mark
        size={compact ? 28 : 44}
        decorative
        style={{ filter: "drop-shadow(0 3px 4px rgba(59,50,44,.25))" }}
      />
      <span className={`wordmark${compact ? " sm" : ""}`}>halve</span>
    </>
  );

  if (focused) {
    return (
      <header className="masthead focused">
        <div className="masthead-inner">
          <div className="masthead-row">
            <Link className="brand" href="/" onClick={go("/")} aria-label="Halve home">
              {brandInner}
            </Link>
            <Link className="backlink" href={backHref} onClick={go(backHref)}>
              <span aria-hidden="true">←</span> {backLabel}
            </Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="masthead">
      <div className="masthead-inner wide">
        <div className="masthead-row">
          <Link className="brand" href="/" onClick={go("/")} aria-label="Halve home">
            {brandInner}
          </Link>
          <nav className="sitenav" aria-label="Site">
            {NAV.map(({ key, label, href }) => (
              <Link
                key={key}
                href={href}
                onClick={go(href)}
                aria-current={active === key ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
            {!hideAuth &&
              (isAuthenticated ? (
                <AccountMenu displayName={displayName || "You"} active={active === "stats" ? "stats" : undefined} />
              ) : (
                <Link href="/auth" className="nav-cta" onClick={go("/auth")}>
                  Sign in
                </Link>
              ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
