"use client";

import { useId, type HTMLAttributes } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export interface RadialGaugeProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  min?: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  size?: number | string;
  tone?: "cyan" | "yellow" | "magenta" | "violet";
  fx?: PixelFxProp;
}

const CIRCUMFERENCE = 100;

export function RadialGauge({
  value = 0,
  min = 0,
  max = 100,
  label,
  showValue = true,
  size = 128,
  tone = "cyan",
  fx = "auto",
  className,
  "aria-label": ariaLabel,
  children,
  ...props
}: RadialGaugeProps) {
  const labelId = useId();
  const pfx = useComponentPixelFx({ kind: "stat-gauge", fx, placement: "compact" });
  const clamped = Math.max(min, Math.min(max, value));
  const ratio = max > min ? (clamped - min) / (max - min) : 0;
  const dash = `${ratio * CIRCUMFERENCE} ${CIRCUMFERENCE}`;

  return (
    <div
      className={cn("mw-ui-radial-gauge", className)}
      data-tone={tone}
      style={{ width: size, height: size }}
      {...pfx.dataAttributes}
      {...props}
    >
      {pfx.layer}
      <div
        className="mw-ui-radial-gauge-meter"
        role="meter"
        aria-label={label ? undefined : (ariaLabel ?? "Gauge")}
        aria-labelledby={label ? labelId : undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped}
        aria-valuetext={String(clamped)}
      >
        <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true" focusable="false">
          <circle className="mw-ui-radial-gauge-track" cx="20" cy="20" r="15.9155" />
          <circle
            className="mw-ui-radial-gauge-value"
            cx="20"
            cy="20"
            r="15.9155"
            pathLength={CIRCUMFERENCE}
            strokeDasharray={dash}
          />
        </svg>
        <div className="mw-ui-radial-gauge-center">
          {label ? <span id={labelId} className="mw-ui-radial-gauge-label">{label}</span> : null}
          {showValue ? <span className="mw-ui-radial-gauge-number">{clamped}</span> : null}
          {children}
        </div>
      </div>
    </div>
  );
}

export const Gauge = RadialGauge;
export type GaugeProps = RadialGaugeProps;
