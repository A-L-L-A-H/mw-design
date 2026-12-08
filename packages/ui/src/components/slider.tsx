"use client";

import { useCallback, useId, type KeyboardEvent, type HTMLAttributes } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export interface SliderProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  showValue?: boolean;
  disabled?: boolean;
  onChange?: (value: number) => void;
  onValueChange?: (value: number) => void;
  fx?: PixelFxProp;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function Slider({
  value,
  defaultValue = 0,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = false,
  disabled = false,
  onChange,
  onValueChange,
  fx = "auto",
  className,
  "aria-label": ariaLabel,
  onKeyDown,
  ...props
}: SliderProps) {
  const labelId = useId();
  const pfx = useComponentPixelFx({ kind: "progress", fx, placement: "compact" });
  const current = clamp(value ?? defaultValue, min, max);
  const percent = max > min ? ((current - min) / (max - min)) * 100 : 0;
  const commit = useCallback(
    (next: number) => {
      const rounded = clamp(Math.round(next / step) * step, min, max);
      onChange?.(rounded);
      onValueChange?.(rounded);
    },
    [max, min, onChange, onValueChange, step],
  );
  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || disabled) return;
      let next: number | null = null;
      if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = current - step;
      if (event.key === "ArrowRight" || event.key === "ArrowUp") next = current + step;
      if (event.key === "Home") next = min;
      if (event.key === "End") next = max;
      if (next === null) return;
      event.preventDefault();
      commit(next);
    },
    [commit, current, disabled, max, min, onKeyDown, step],
  );

  return (
    <div
      className={cn("mw-ui-slider", className)}
      data-disabled={disabled ? "true" : "false"}
      {...pfx.dataAttributes}
      {...props}
    >
      {label || showValue ? (
        <div className="mw-ui-slider-header">
          <span id={labelId} className="mw-ui-slider-label">{label}</span>
          {showValue ? (
            <output className="mw-ui-slider-value" htmlFor={labelId}>{current}</output>
          ) : null}
        </div>
      ) : null}
      <div
        className="mw-ui-slider-track"
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label ? undefined : (ariaLabel ?? "Slider")}
        aria-labelledby={label ? labelId : undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current}
        aria-valuetext={String(current)}
        aria-orientation="horizontal"
        aria-disabled={disabled || undefined}
        onKeyDown={handleKeyDown}
      >
        <div className="mw-ui-slider-fill" style={{ width: `${percent}%` }}>
          {pfx.layer}
        </div>
        <span className="mw-ui-slider-thumb" aria-hidden="true" />
      </div>
    </div>
  );
}
