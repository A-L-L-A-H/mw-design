'use client';
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type EpistemicBranchChoice = "preserve-unknown" | "mark-draft" | "request-source";

export type EpistemicBranchPanelProps = {
  selectedBranch: EpistemicBranchChoice;
  gapCount: number;
  onSelectBranch: (branch: EpistemicBranchChoice) => void;
  fx?: PixelFxProp;
  className?: string;
};

const BRANCH_OPTIONS: ReadonlyArray<{
  id: EpistemicBranchChoice;
  label: string;
  detail: string;
}> = [
  {
    id: "preserve-unknown",
    label: "Preserve unknown gap",
    detail: "Keep missing facts explicit until verified by a primary witness.",
  },
  {
    id: "mark-draft",
    label: "Mark working draft",
    detail: "Flag the panel as tentative while waiting for editorial sign-off.",
  },
  {
    id: "request-source",
    label: "Request primary source",
    detail: "Attach a verification ticket before publishing.",
  },
];

export function EpistemicBranchPanel({
  selectedBranch,
  gapCount,
  onSelectBranch,
  fx = "auto",
  className = "",
}: EpistemicBranchPanelProps) {
  const pfx = useComponentPixelFx({
    kind: "epistemic-branch-panel",
    fx,
    placement: "background",
  });
  return (
    <section
      className={cn("mw-ui-epistemic-branch", className)}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{
        position: "relative",
        overflow: "hidden",
        display: "grid",
        gap: "0.75rem",
        padding: "1rem",
        border: "2px solid var(--mw-border-strong)",
        background: "var(--mw-surface-muted)",
      }}
    >
      {pfx.layer}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.5rem",
        }}
      >
        <strong style={{ fontSize: "0.95rem" }}>Epistemic Branch Decision</strong>
        <Badge variant={gapCount > 0 ? "warning" : "success"} size="sm">
          {gapCount} open {gapCount === 1 ? "gap" : "gaps"}
        </Badge>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {BRANCH_OPTIONS.map((option) => (
          <Button
            key={option.id}
            size="sm"
            variant={selectedBranch === option.id ? "magenta" : "outline"}
            aria-pressed={selectedBranch === option.id}
            type="button"
            onClick={() => onSelectBranch(option.id)}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--mw-muted-foreground)" }}>
        {BRANCH_OPTIONS.find((b) => b.id === selectedBranch)?.detail}
      </p>
    </section>
  );
}
