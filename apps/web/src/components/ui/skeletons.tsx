import { Mark } from "@/components/symbols/Mark";

function Sk({
  w,
  h,
  r = 12,
  delay = 0,
  style,
}: {
  w?: number | string;
  h: number | string;
  r?: number | string;
  delay?: number;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: r,
        background: "rgba(59,50,44,.10)",
        animation: "breathe 1.9s ease-in-out infinite",
        animationDelay: delay ? `${delay}s` : undefined,
        flex: "none",
        ...style,
      }}
    />
  );
}

function SkHeader({ wide = true, focused = false }: { wide?: boolean; focused?: boolean }) {
  return (
    <header className="masthead">
      <div className={`masthead-inner${wide ? " wide" : ""}`}>
        <div className="masthead-row">
          <span className="brand">
            <Mark size={focused ? 38 : 28} decorative />
            <span className="wordmark sm">halve</span>
          </span>
          {!focused && (
            <span style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <Sk w={54} h={14} delay={0.05} />
              <Sk w={48} h={14} delay={0.1} />
              <Sk w={36} h={36} r="50%" delay={0.15} />
            </span>
          )}
        </div>
      </div>
    </header>
  );
}

function Shell({ children, srLabel, wide = true }: { children: React.ReactNode; srLabel: string; wide?: boolean }) {
  return (
    <div
      style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "var(--paper)" }}
      role="status"
      aria-busy="true"
      aria-label={srLabel}
    >
      <SkHeader wide={wide} />
      {children}
    </div>
  );
}

export function SkeletonHome() {
  return (
    <Shell srLabel="Loading today’s puzzle">
      <div className="stage wide" style={{ flex: 1 }}>
        <div style={{ display: "flex", gap: 48, alignItems: "center", flexWrap: "wrap", paddingTop: 24 }}>
          <div style={{ flex: "1 1 340px", display: "flex", flexDirection: "column", gap: 18 }}>
            <Sk w={220} h={11} />
            <Sk w="min(320px,80%)" h={54} />
            <Sk w={320} h={54} style={{ marginTop: -30 }} delay={0.08} />
            <Sk w="90%" h={16} delay={0.16} />
            <div style={{ display: "flex", gap: 18 }}>
              <Sk w={130} h={48} r={999} delay={0.24} />
              <Sk w={90} h={14} delay={0.3} />
            </div>
          </div>
          <div style={{ flex: "1 1 300px", maxWidth: 380, display: "flex", justifyContent: "center" }}>
            <Sk w="100%" h="auto" r={22} style={{ aspectRatio: 1 }} delay={0.2} />
          </div>
        </div>
      </div>
    </Shell>
  );
}

export function SkeletonPlay() {
  return (
    <Shell srLabel="Loading the puzzle" wide={false}>
      <div className="stage" style={{ flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
          <Sk w={180} h={12} />
        </div>
        <Sk w="100%" h="auto" r={28} style={{ aspectRatio: 1 }} delay={0.1} />
        <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 28 }}>
          <Sk w={100} h={48} r={999} delay={0.25} />
          <Sk w={100} h={48} r={999} delay={0.32} />
          <Sk w={70} h={14} delay={0.4} style={{ alignSelf: "center" }} />
        </div>
      </div>
    </Shell>
  );
}

export function SkeletonArchive() {
  return (
    <Shell srLabel="Loading the archive">
      <div className="stage wide" style={{ flex: 1 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 28 }}>
          <Sk w={190} h={11} />
          <Sk w="min(340px,70%)" h={54} delay={0.1} />
          <Sk w="min(420px,90%)" h={16} delay={0.2} />
        </div>
        <div style={{ display: "flex", gap: 36, flexWrap: "wrap" }}>
          <Sk w="100%" h={420} r={22} style={{ flex: "1 1 480px" }} delay={0.25} />
          <Sk w="100%" h={300} r={22} style={{ flex: "1 1 280px" }} delay={0.35} />
        </div>
      </div>
    </Shell>
  );
}

export function SkeletonStats() {
  return (
    <Shell srLabel="Loading your statistics">
      <div className="stage wide" style={{ flex: 1 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 32 }}>
          <Sk w={190} h={11} />
          <Sk w={240} h={50} delay={0.1} />
        </div>
        <Sk w="100%" h={220} r={28} delay={0.2} style={{ marginBottom: 44 }} />
        <div style={{ display: "flex", gap: 48, flexWrap: "wrap" }}>
          <Sk w="100%" h={260} r={22} style={{ flex: "1 1 320px" }} delay={0.3} />
          <Sk w="100%" h={260} r={22} style={{ flex: "1 1 320px" }} delay={0.4} />
        </div>
      </div>
    </Shell>
  );
}

export function SkeletonPractice() {
  return (
    <Shell srLabel="Loading practice">
      <div className="stage wide" style={{ flex: 1 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 32 }}>
          <Sk w={170} h={11} />
          <Sk w="min(340px,80%)" h={54} delay={0.1} />
          <Sk w="min(440px,90%)" h={16} delay={0.2} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 720 }}>
          {[0, 0.12, 0.24].map((d, i) => (
            <Sk key={i} w="100%" h={94} r={22} delay={d} />
          ))}
        </div>
      </div>
    </Shell>
  );
}

export function SkeletonSimple() {
  return (
    <Shell srLabel="Loading">
      <div className="stage narrow" style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
        <Sk w={150} h={11} />
        <Sk w="min(360px,80%)" h={50} delay={0.12} />
        <Sk w="min(320px,70%)" h={16} delay={0.24} />
        <Sk w={220} h={48} r={999} delay={0.36} />
      </div>
    </Shell>
  );
}
