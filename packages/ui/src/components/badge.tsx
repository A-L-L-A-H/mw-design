"use client";

import { forwardRef, useState, type HTMLAttributes } from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import {
  resolveComponentPixelFx,
  type EmpirePaletteId,
  type PixelFxEffectId,
} from "../pixelfx-registry.js";

export type BadgeVariant =
  | "default"
  | "primary"
  | "magenta"
  | "cyan"
  | "success"
  | "warning"
  | "destructive";

export type BadgeSize = "sm" | "md";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  fx?: PixelFxEffectId | "auto" | false;
  fxPalette?: EmpirePaletteId;
  fxTrigger?: "hover" | "always";
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      variant = "default",
      size = "md",
      fx = "auto",
      fxPalette,
      fxTrigger = "hover",
      className,
      children,
      onMouseEnter,
      onMouseLeave,
      ...props
    },
    ref,
  ) => {
  const [hovered, setHovered] = useState(false);
  const autoFx = resolveComponentPixelFx("badge", variant);
  const resolvedEffectId =
    fx === false ? null : fx === "auto" ? autoFx.effectId : fx;
  const fxActive = Boolean(
    resolvedEffectId && (fxTrigger === "always" || hovered),
  );

  return (
    <span
      ref={ref}
      className={className ? `mw-ui-badge ${className}` : "mw-ui-badge"}
      data-variant={variant}
      data-size={size}
      data-slot="badge"
      data-pixelfx={resolvedEffectId ?? undefined}
      data-pixelfx-ready={resolvedEffectId ? "true" : undefined}
      onMouseEnter={(event) => {
        if (resolvedEffectId && fxTrigger === "hover") setHovered(true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        if (resolvedEffectId && fxTrigger === "hover") setHovered(false);
        onMouseLeave?.(event);
      }}
      {...props}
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
          width={64}
          height={32}
        />
      ) : null}
      <span>{children}</span>
    </span>
  );
  },
);

Badge.displayName = "Badge";
