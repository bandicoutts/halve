"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveDisplayName } from "@/app/actions/save-display-name";
import { DISPLAY_NAME_MAX } from "@/lib/display-name";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { GhostLink } from "@/components/ui/GhostLink";
import { Button } from "@/components/ui/Button";
import { Colophon } from "@/components/ui/Colophon";

interface OnboardingScreenProps {
  next: string;
  displayName?: string | undefined;
}

export function OnboardingScreen({ next, displayName }: OnboardingScreenProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Enter a name, or skip for now.");
      return;
    }
    if (trimmed.length > DISPLAY_NAME_MAX) {
      setError(`Keep it to ${DISPLAY_NAME_MAX} characters or fewer.`);
      return;
    }
    setError(null);
    setLoading(true);
    const result = await saveDisplayName(trimmed);
    setLoading(false);
    if (!result.ok) {
      setError(
        result.invalid
          ? `Use ${DISPLAY_NAME_MAX} characters or fewer.`
          : "We couldn’t save your name. Try again."
      );
      return;
    }
    router.replace(next);
  }

  function skip() {
    router.replace(next);
  }

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "var(--paper)" }}>
      <SiteHeader compact isAuthenticated displayName={displayName} />

      <div className="ob-wrap" style={{ flex: 1 }}>
        <p className="kicker">Your profile</p>
        <h1 className="ob-title">What should we call you?</h1>
        <p className="ob-body">This appears on your stats page. You can skip this for now.</p>

        <form className="ob-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="ob-name">Display name</label>
            <input
              id="ob-name"
              className="input"
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              maxLength={DISPLAY_NAME_MAX}
              autoFocus
              autoComplete="name"
              aria-describedby="ob-count ob-error"
              aria-invalid={error ? true : undefined}
              readOnly={loading}
            />
            <span className="field-hint" id="ob-count">
              {name.length} / {DISPLAY_NAME_MAX}
            </span>
            {error && (
              <span className="field-error" id="ob-error" role="alert">
                {error}
              </span>
            )}
          </div>
          <div className="ob-actions">
            <Button variant="butter" type="submit" disabled={loading}>
              {loading ? "Saving…" : "Save name"}
            </Button>
            <GhostLink onClick={skip} disabled={loading}>
              Skip for now
            </GhostLink>
          </div>
        </form>

        <Colophon />
      </div>
    </div>
  );
}
