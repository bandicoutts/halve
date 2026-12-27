"use client";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { GhostLink } from "@/components/ui/GhostLink";
import { Button } from "@/components/ui/Button";
import { Colophon } from "@/components/ui/Colophon";
import { Mark } from "@/components/symbols/Mark";

type MarkTone = "standard" | "soft" | "faint" | "quiet";

interface Action {
  label: string;
  href?: string;
  onClick?: () => void;
}

interface MessageScreenProps {
  /** Brand-mark visibility for the message state. */
  mark: MarkTone;
  kicker: string;
  headline: string;
  body: React.ReactNode;
  primary: Action;
  secondary?: Action | undefined;
}

/** Centered message screen for 404 / error / unavailable states. */
export function MessageScreen({ mark, kicker, headline, body, primary, secondary }: MessageScreenProps) {
  const opacity = mark === "faint" ? 0.45 : mark === "quiet" ? 0.75 : 1;
  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "var(--paper)" }}>
      <SiteHeader />
      <div className="stage wide" style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div className="msg" style={{ flex: 1, minHeight: 0 }}>
          <Mark
            size={72}
            decorative
            style={{ filter: "drop-shadow(0 3px 4px rgba(59,50,44,.25))", opacity }}
          />
          <p className="kicker">{kicker}</p>
          <h1 className="msg-title">{headline}</h1>
          <p className="msg-body">{body}</p>
          <div className="msg-actions">
            <Button variant="butter" href={primary.href} onClick={primary.onClick}>
              {primary.label}
            </Button>
            {secondary && (
              <GhostLink href={secondary.href} onClick={secondary.onClick}>
                {secondary.label}
              </GhostLink>
            )}
          </div>
        </div>
        <Colophon />
      </div>
    </div>
  );
}
