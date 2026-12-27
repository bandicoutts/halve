"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { GhostLink } from "@/components/ui/GhostLink";
import { Button } from "@/components/ui/Button";
import { Colophon } from "@/components/ui/Colophon";
import { Mark } from "@/components/symbols/Mark";

const PASSWORD_MIN_LENGTH = 15;

function friendlyError(msg: string): string {
  const lower = msg.toLowerCase();
  if (lower.includes("rate limit") || lower.includes("429"))
    return "Too many attempts. Wait a minute and try again.";
  if (lower.includes("user already registered"))
    return "An account with this email already exists. Try a magic link.";
  if (lower.includes("invalid login credentials"))
    return "That email and password do not match.";
  if (lower.includes("weak password") || lower.includes("password"))
    return `Use a password of at least ${PASSWORD_MIN_LENGTH} characters.`;
  if (lower.includes("email not confirmed"))
    return "Please confirm your email first. Check your inbox.";
  return msg;
}

function AuthLayout({ form }: { form: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "var(--paper)" }}>
      <SiteHeader hideAuth />
      <div className="auth-split" style={{ flex: 1 }}>
        <div className="auth-brand">
          <Mark size={120} decorative style={{ filter: "drop-shadow(0 3px 4px rgba(59,50,44,.25))" }} />
          <span className="wordmark">halve</span>
          <p className="auth-value">
            One streak.
            <br />
            Every device.
          </p>
          <p className="auth-sub">
            A daily logic puzzle. Sign in to sync your solves, streak and stats across the web and
            the app.
          </p>
        </div>
        <div className="auth-form">{form}</div>
      </div>
      <Colophon />
    </div>
  );
}

function EmailField({
  id,
  value,
  onChange,
  error,
  autoFocus,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  error?: string | null;
  autoFocus?: boolean;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>Email</label>
      <input
        id={id}
        className="input"
        type="email"
        placeholder="you@example.com"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoFocus={autoFocus}
        autoComplete="email"
        required
        aria-invalid={error ? true : undefined}
      />
    </div>
  );
}

function PasswordField({
  value,
  onChange,
  autoComplete,
}: {
  value: string;
  onChange: (v: string) => void;
  autoComplete: "current-password" | "new-password";
}) {
  return (
    <div className="field">
      <label htmlFor="auth-password">Password</label>
      <input
        id="auth-password"
        className="input"
        type="password"
        placeholder={autoComplete === "current-password" ? "Your password" : "15 characters or more"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        required
      />
    </div>
  );
}

type AuthMode = "magic" | "password";
type PasswordIntent = "sign-in" | "create";

export function AuthScreen({
  initialError,
  setPasswordMode,
}: {
  initialError?: string | undefined;
  setPasswordMode?: boolean | undefined;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("magic");
  const [passwordIntent, setPasswordIntent] = useState<PasswordIntent>("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError(null);
    setNotice(null);
  }

  function toggleIntent() {
    setPasswordIntent((v) => (v === "sign-in" ? "create" : "sign-in"));
    setError(null);
    setNotice(null);
  }

  async function handleSetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < PASSWORD_MIN_LENGTH) {
      setError(`Use at least ${PASSWORD_MIN_LENGTH} characters.`);
      return;
    }
    setError(null);
    setLoading(true);
    const supabase = createClient();
    const { error: supaError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (supaError) {
      setError(friendlyError(supaError.message));
      return;
    }
    router.push("/");
    router.refresh();
  }

  if (setPasswordMode) {
    return (
      <AuthLayout
        form={
          <form onSubmit={handleSetPassword} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <p className="kicker" style={{ marginBottom: 10 }}>Account · Set password</p>
            <h1 className="auth-title" style={{ marginBottom: 12 }}>Set a password.</h1>
            <p className="auth-body" style={{ marginBottom: 20 }}>
              Sign in with this instead of an email link next time. Use a passphrase of{" "}
              {PASSWORD_MIN_LENGTH} characters or more.
            </p>
            {error && (
              <p className="field-error" role="alert" style={{ margin: 0 }}>
                {error}
              </p>
            )}
            <PasswordField value={password} onChange={setPassword} autoComplete="new-password" />
            <div className="auth-actions">
              <Button variant="butter" type="submit" disabled={loading}>
                {loading ? "Saving…" : "Set password"}
              </Button>
              <GhostLink onClick={() => router.push("/")}>Cancel</GhostLink>
            </div>
          </form>
        }
      />
    );
  }

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault();
    if (!email) {
      setError("Enter your email to continue.");
      return;
    }
    setError(null);
    setNotice(null);
    setLoading(true);
    const supabase = createClient();
    const { error: supaError } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setLoading(false);
    if (supaError) {
      setError(friendlyError(supaError.message));
      return;
    }
    setSent(true);
  }

  async function handlePasswordAuth(e: React.FormEvent) {
    e.preventDefault();
    if (!email) {
      setError("Enter your email to continue.");
      return;
    }
    if (!password) {
      setError("Enter your password to continue.");
      return;
    }
    if (passwordIntent === "create" && password.length < PASSWORD_MIN_LENGTH) {
      setError(`Use at least ${PASSWORD_MIN_LENGTH} characters.`);
      return;
    }

    setError(null);
    setNotice(null);
    setLoading(true);
    const supabase = createClient();
    const result =
      passwordIntent === "sign-in"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
          });
    setLoading(false);

    if (result.error) {
      setError(friendlyError(result.error.message));
      return;
    }

    if (passwordIntent === "create" && !result.data.session) {
      setNotice(`Check ${email} to confirm your account.`);
      return;
    }

    router.push(passwordIntent === "create" ? "/onboarding" : "/");
    router.refresh();
  }

  if (sent) {
    return (
      <AuthLayout
        form={
          <>
            <p className="kicker" style={{ color: "var(--clay-dark)", marginBottom: 10 }}>
              Link sent
            </p>
            <h1 className="auth-title" style={{ marginBottom: 12 }}>Check your email.</h1>
            <p className="auth-body" style={{ marginBottom: 20 }}>
              We sent a sign-in link to <strong style={{ color: "var(--ink)" }}>{email}</strong>. It
              expires in 15 minutes.
            </p>
            <div
              className="auth-actions"
              style={{ borderTop: "1px solid rgba(59,50,44,.14)", paddingTop: 18 }}
            >
              <GhostLink onClick={() => setSent(false)}>Use a different email</GhostLink>
              <GhostLink href="/play">Play without an account →</GhostLink>
            </div>
          </>
        }
      />
    );
  }

  const isMagic = mode === "magic";
  const isCreate = passwordIntent === "create";

  return (
    <AuthLayout
      form={
        <>
          <div className="seg-group" role="group" aria-label="Sign-in method">
            <button
              type="button"
              className="seg"
              aria-pressed={isMagic}
              onClick={() => switchMode("magic")}
            >
              Email link
            </button>
            <button
              type="button"
              className="seg"
              aria-pressed={!isMagic}
              onClick={() => switchMode("password")}
            >
              Password
            </button>
          </div>

          {initialError && (
            <p className="auth-notice" role="alert" style={{ margin: 0 }}>
              {initialError}
            </p>
          )}
          {notice && (
            <p className="auth-notice" role="status" style={{ margin: 0 }}>
              {notice}
            </p>
          )}
          {error && (
            <p className="field-error" role="alert" style={{ margin: 0 }}>
              {error}
            </p>
          )}

          {isMagic ? (
            <div>
              <p className="kicker" style={{ marginBottom: 10 }}>Sign in · Email link</p>
              <h1 className="auth-title" style={{ marginBottom: 12 }}>
                {initialError ? "Let’s try that again." : "Sign in with an email link."}
              </h1>
              <p className="auth-body" style={{ marginBottom: 20 }}>
                Enter your email and we&rsquo;ll send you a sign-in link.
              </p>
              <form onSubmit={handleMagicLink} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <EmailField
                  id="auth-email"
                  value={email}
                  onChange={setEmail}
                  error={error}
                  autoFocus={!initialError}
                />
                <div className="auth-actions">
                  <Button variant="butter" type="submit" disabled={loading}>
                    {loading ? "Sending…" : "Email me a link"}
                  </Button>
                  <GhostLink onClick={() => router.push("/play")}>
                    Play without an account →
                  </GhostLink>
                </div>
              </form>
            </div>
          ) : (
            <div>
              <p className="kicker" style={{ marginBottom: 10 }}>
                {isCreate ? "Create account · Password" : "Sign in · Password"}
              </p>
              <h1 className="auth-title" style={{ marginBottom: 12 }}>
                {isCreate ? "Create your account." : "Sign in with your password."}
              </h1>
              <p className="auth-body" style={{ marginBottom: 20 }}>
                {isCreate
                  ? `Use a passphrase of ${PASSWORD_MIN_LENGTH} characters or more.`
                  : "Use a saved password, or switch back to an email link any time."}
              </p>
              <form
                onSubmit={handlePasswordAuth}
                style={{ display: "flex", flexDirection: "column", gap: 18 }}
              >
                <EmailField id="auth-email-2" value={email} onChange={setEmail} />
                <PasswordField
                  value={password}
                  onChange={setPassword}
                  autoComplete={isCreate ? "new-password" : "current-password"}
                />
                <div className="auth-actions">
                  <Button variant="butter" type="submit" disabled={loading}>
                    {loading
                      ? isCreate
                        ? "Creating…"
                        : "Checking…"
                      : isCreate
                        ? "Create account"
                        : "Sign in"}
                  </Button>
                  <GhostLink onClick={toggleIntent}>
                    {isCreate ? "I already have an account" : "Create an account"}
                  </GhostLink>
                </div>
              </form>
            </div>
          )}
        </>
      }
    />
  );
}
