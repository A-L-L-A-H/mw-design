'use client';
import { useState, type HTMLAttributes } from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx } from "../pixelfx-registry.js";

export interface PaperNoteProps extends HTMLAttributes<HTMLDivElement> {
  accent?: "yellow" | "magenta" | "cyan" | "paper";
  fx?: boolean | "auto";
}

export function PaperNote({
  accent = "yellow",
  fx = "auto",
  className,
  style,
  children,
  onMouseEnter,
  onMouseLeave,
  ...props
}: PaperNoteProps) {
  const [hovered, setHovered] = useState(false);
  const fxEnabled = fx !== false;
  const resolvedFx = resolveComponentPixelFx("panel", accent);
  const bg =
    accent === "magenta"
      ? "var(--mw-magenta)"
      : accent === "cyan"
        ? "var(--mw-cyan)"
        : accent === "paper"
          ? "var(--mw-paper-raised)"
          : "var(--mw-yellow)";
  const fg =
    accent === "paper"
      ? "var(--mw-ink)"
      : accent === "magenta"
        ? "var(--mw-on-magenta)"
        : "var(--mw-on-accent)";

  return (
    <div
      className={className ? `mw-ui-paper-note ${className}` : "mw-ui-paper-note"}
      data-pixelfx={fxEnabled ? resolvedFx.effectId : "none"}
      data-pixelfx-ready="true"
      onMouseEnter={(e) => {
        setHovered(true);
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        setHovered(false);
        onMouseLeave?.(e);
      }}
      style={{
        position: "relative",
        overflow: "hidden",
        background: bg,
        color: fg,
        ...style,
      }}
      {...props}
    >
      {fxEnabled ? (
        <PixelFxComponentLayer
          effectId={resolvedFx.effectId}
          paletteId={resolvedFx.paletteId}
          layer={resolvedFx.layer}
          loop
          active={hovered}
          speed={resolvedFx.speed}
          seed={resolvedFx.seed}
          lightK={resolvedFx.lightK}
          placement="background"
        />
      ) : null}
      <div style={{ position: "relative", zIndex: 2 }}>{children}</div>
    </div>
  );
}
