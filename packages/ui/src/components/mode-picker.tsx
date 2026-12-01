'use client';
import { useId } from "react";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";

export type DesktopExperienceMode = "workspace" | "developer";

export type ModePickerProps = {
  currentMode?: DesktopExperienceMode;
  onSelect: (mode: DesktopExperienceMode) => void;
  onDismiss?: () => void;
  fx?: PixelFxProp;
};

const MODE_OPTIONS: ReadonlyArray<{
  id: DesktopExperienceMode;
  title: string;
  description: string;
}> = [
  {
    id: "workspace",
    title: "Workspace",
    description: "Offline-first, zero technical clutter.",
  },
  {
    id: "developer",
    title: "DX / Developer",
    description: "Full AI Mission Control.",
  },
];

export function ModePicker({
  currentMode,
  onSelect,
  onDismiss,
  fx = "auto",
}: ModePickerProps) {
  const titleId = useId();
  const descId = useId();
  const pfx = useComponentPixelFx({
    kind: "mode-picker",
    fx,
    placement: "burst",
  });

  return (
    <div
      data-slot="mode-picker"
      role="dialog"
      aria-modal="true"
      aria-label="Choose desktop experience mode"
      aria-labelledby={titleId}
      aria-describedby={descId}
      {...pfx.dataAttributes}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: "var(--mw-z-modal, 60)" as unknown as number,
        background: "var(--mw-backdrop)",
        display: "grid",
        placeItems: "center",
        padding: "1rem",
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss?.();
      }}
    >
      <div
        style={{
          position: "relative",
          width: "min(34rem, 100%)",
          padding: "1.25rem",
          border: "2px solid var(--mw-border-strong)",
          background: "var(--mw-surface)",
          boxShadow: "var(--mw-shadow-ink-lg)",
          display: "grid",
          gap: "0.85rem",
          overflow: "hidden",
        }}
      >
        {pfx.layer}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h2 id={titleId} style={{ margin: 0, fontSize: "1.1rem" }}>
            Choose Your Desktop Experience
          </h2>
          <Button size="xs" variant="ghost" type="button" onClick={onDismiss} aria-label="Close mode selector">
            Close
          </Button>
        </div>
        <p id={descId} style={{ margin: 0, fontSize: "0.85rem", color: "var(--mw-muted-foreground)" }}>
          Pick the workspace layout that matches your flow.
        </p>
        <div style={{ display: "grid", gap: "0.55rem" }}>
          {MODE_OPTIONS.map((option) => {
            const active = option.id === currentMode;
            return (
              <button
                key={option.id}
                type="button"
                className="mw-ui-mode-btn"
                data-mode-option={option.id}
                data-selected={active ? "true" : "false"}
                aria-pressed={active}
                onClick={(e) => {
                  pfx.triggerBurst(e);
                  onSelect(option.id);
                }}
                style={{
                  textAlign: "left",
                  padding: "0.8rem",
                  border: active
                    ? "2px solid var(--mw-primary)"
                    : "1.5px solid var(--mw-border)",
                  background: active
                    ? "var(--mw-surface-muted)"
                    : "var(--mw-surface)",
                  color: "var(--mw-foreground)",
                  cursor: "pointer",
                  display: "grid",
                  gap: "0.25rem",
                }}
              >
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <strong>{option.title}</strong>
                  {active ? (
                    <Badge variant="primary" size="sm">
                      Active
                    </Badge>
                  ) : null}
                </span>
                <small style={{ color: "var(--mw-muted-foreground)" }}>
                  {option.description}
                </small>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}