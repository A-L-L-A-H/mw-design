'use client';
import { useState, type HTMLAttributes, type ReactNode } from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx } from "../pixelfx-registry.js";

export interface MetricTileProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
  value?: string | number;
  detail?: string;
  accent?: "magenta" | "cyan" | "yellow" | "violet" | "green" | "default";
  surface?: "paper" | "ink";
  frame?: "line" | "torn";
  icon?: ReactNode;
  fx?: boolean | "auto";
  error?: string;
  size?: "default" | "compact" | "hero";
  interactive?: boolean;
}

export function MetricTile({
  label,
  value,
  detail,
  accent = "default",
  surface = "paper",
  frame = "line",
  icon,
  fx = "auto",
  size = "default",
  interactive = false,
  className,
  style,
  onMouseEnter,
  onMouseLeave,
  ...props
}: MetricTileProps) {
  const [hovered, setHovered] = useState(false);
  const fxEnabled = fx !== false;
  const resolvedFx = resolveComponentPixelFx("metric-tile", accent);
  const accentColor =
    accent === "magenta"
      ? "var(--mw-magenta)"
      : accent === "cyan"
        ? "var(--mw-cyan)"
        : accent === "yellow"
          ? "var(--mw-yellow)"
          : accent === "violet"
            ? "var(--mw-violet)"
            : "var(--mw-border-strong)";

  return (
    <div
      className={
        className ? `mw-ui-metric-tile ${className}` : "mw-ui-metric-tile"
      }
      data-surface={surface}
      data-frame={frame}
      data-interactive={interactive ? "true" : undefined}
      data-size={size}
      data-accent={accent}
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
        borderTopWidth: "4px",
        borderTopColor: accentColor,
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
      <div className="mw-ui-metric-tile-top">
        <span>{label}</span>
        {icon ? <span aria-hidden="true">{icon}</span> : null}
      </div>
      <strong className="mw-ui-metric-tile-value">{value}</strong>
      {detail ? <span className="mw-ui-metric-tile-detail">{detail}</span> : null}
    </div>
  );
}
