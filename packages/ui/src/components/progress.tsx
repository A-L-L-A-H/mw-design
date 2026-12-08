'use client';
import { forwardRef, useState, type HTMLAttributes } from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import {
  resolveComponentPixelFx,
  type EmpirePaletteId,
  type PixelFxEffectId,
} from "../pixelfx-registry.js";

export type ProgressVariant =
  | "default"
  | "magenta"
  | "cyan"
  | "success"
  | "warning"
  | "destructive";

export type ProgressSize = "sm" | "md" | "lg";

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  indeterminate?: boolean;
  variant?: ProgressVariant;
  size?: ProgressSize;
  fx?: PixelFxEffectId | "auto" | false;
  fxPalette?: EmpirePaletteId;
  fxTrigger?: "hover" | "always";
}

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      value = 0,
      max = 100,
      label,
      showValue = false,
      indeterminate = false,
      variant = "default",
      size = "md",
      fx = "auto",
      fxPalette,
      fxTrigger,
      className,
      "aria-label": ariaLabel,
      onMouseEnter,
      onMouseLeave,
      ...props
    },
    ref,
  ) => {
  const [hovered, setHovered] = useState(false);
  const clamped = Math.max(0, Math.min(max, value));
  const pct = max > 0 ? Math.round((clamped / max) * 100) : 0;
  const autoFx = resolveComponentPixelFx("progress", variant);
  const resolvedEffectId =
    fx === false ? null : fx === "auto" ? autoFx.effectId : fx;
  const effectiveTrigger = fxTrigger ?? "always";
  const fxActive = Boolean(
    resolvedEffectId && (effectiveTrigger === "always" || hovered),
  );

  return (
    <div
      ref={ref}
      className={className ? `mw-ui-progress ${className}` : "mw-ui-progress"}
      data-variant={variant}
      data-size={size}
      data-indeterminate={indeterminate ? "true" : "false"}
      data-pixelfx={resolvedEffectId ?? undefined}
      data-pixelfx-ready={resolvedEffectId ? "true" : undefined}
      {...props}
      onMouseEnter={(event) => {
        if (resolvedEffectId && effectiveTrigger === "hover") setHovered(true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        if (resolvedEffectId && effectiveTrigger === "hover") setHovered(false);
        onMouseLeave?.(event);
      }}
    >
      {label || showValue ? (
        <div className="mw-ui-progress-header">
          <span className="mw-ui-progress-label">{label}</span>
          {showValue && !indeterminate ? (
            <span className="mw-ui-progress-value">{pct}%</span>
          ) : null}
        </div>
      ) : null}
      <div
        className="mw-ui-progress-track"
        role="progressbar"
        aria-label={ariaLabel ?? label ?? "Progress"}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : clamped}
      >
        <div
          className="mw-ui-progress-indicator"
          style={
            indeterminate
              ? { position: "relative", overflow: "hidden" }
              : { width: `${pct}%`, position: "relative", overflow: "hidden" }
          }
        >
          {resolvedEffectId ? (
            <PixelFxComponentLayer
              effectId={resolvedEffectId}
              paletteId={fxPalette ?? autoFx.paletteId}
              layer={autoFx.layer}
              loop
              active={fxActive}
              speed={autoFx.speed}
              seed={autoFx.seed}
              lightK={autoFx.lightK}
              placement="inline"
              width={96}
              height={24}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
},
);

Progress.displayName = "Progress";
