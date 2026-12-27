"use client";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { GhostLink } from "@/components/ui/GhostLink";

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
}

const RULES: { glyph: string; text: React.ReactNode }[] = [
  {
    glyph: "3 + 3",
    text: "Every row and column has three crosses and three rings.",
  },
  {
    glyph: "✕✕",
    text: "Never more than two of the same symbol in a row, across or down.",
  },
  {
    glyph: "=",
    text: (
      <>
        Cells joined by <strong>=</strong> hold the same symbol.
      </>
    ),
  },
  {
    glyph: "≠",
    text: (
      <>
        Cells joined by <strong>≠</strong> hold opposite symbols.
      </>
    ),
  },
];

/** How-to-play modal — opened from Home and every play screen. */
export function RulesModal({ open, onClose }: RulesModalProps) {
  const ref = useFocusTrap<HTMLDivElement>(open, onClose);
  if (!open) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(27,26,23,.38)",
        zIndex: 60,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rules-title"
        tabIndex={-1}
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: "min(460px, calc(100vw - 48px))",
          width: "100%",
          animation: "fadeup 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) both",
        }}
      >
        <div className="modal-head">
          <h2 id="rules-title" className="modal-title">
            How to play
          </h2>
          <GhostLink onClick={onClose}>Close</GhostLink>
        </div>

        <ul className="rules-list">
          {RULES.map((rule) => (
            <li key={rule.glyph}>
              <span className="rules-glyph">{rule.glyph}</span>
              <p>{rule.text}</p>
            </li>
          ))}
        </ul>

        <p className="modal-note">
          Tap a cell to cycle through empty, cross and ring. Every puzzle can be solved by deduction.
        </p>
      </div>
    </div>
  );
}
