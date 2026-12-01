"use client";

import { forwardRef, useState, type HTMLAttributes } from "react";
import { JaggedBorderSvg, PixelFxComponentLayer } from "../pixelfx.js";
import {
  resolveComponentPixelFx,
  type EmpirePaletteId,
  type PixelFxEffectId,
} from "../pixelfx-registry.js";

export type AlertVariant =
  | "default"
  | "info"
  | "success"
  | "warning"
  | "destructive";

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  jagged?: boolean;
  fx?: PixelFxEffectId | "auto" | false;
  fxPalette?: EmpirePaletteId;
  fxTrigger?: "hover" | "always";
  onDismiss?: () => void;
}

const ALERT_VARIANT_BORDER_COLOR: Record<AlertVariant, string> = {
  default: "var(--mw-yellow)",
  info: "var(--mw-cyan)",
  success: "var(--mw-success)",
  warning: "var(--mw-warning)",
  destructive: "var(--mw-destructive)",
};

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  function Alert(
    {
      variant = "default",
      jagged = true,
      fx = "auto",
      fxPalette,
      fxTrigger = "always",
      onDismiss,
      className,
      children,
      onMouseEnter,
      onMouseLeave,
      ...props
    },
    ref,
  ) {
    const [hovered, setHovered] = useState(false);
    const autoFx = resolveComponentPixelFx("alert", variant);
    const resolvedEffectId =
      fx === false ? null : fx === "auto" ? autoFx.effectId : fx;
    const fxActive = Boolean(
      resolvedEffectId && (fxTrigger === "always" || hovered),
    );

    return (
      <div
        ref={ref}
        role={variant === "destructive" ? "alert" : "status"}
        className={className ? `mw-ui-alert ${className}` : "mw-ui-alert"}
        data-variant={variant}
        data-jagged={jagged ? "true" : undefined}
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
        {jagged ? (
          <JaggedBorderSvg color={ALERT_VARIANT_BORDER_COLOR[variant]} />
        ) : null}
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
            placement="background"
          />
        ) : null}
        {children}
        {onDismiss ? (
          <button
            type="button"
            className="mw-ui-alert-dismiss"
            onClick={onDismiss}
            aria-label="Dismiss alert"
          >
            ×
          </button>
        ) : null}
      </div>
    );
  },
);

Alert.displayName = "Alert";

export function AlertTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h4
      className={className ? `mw-ui-alert-title ${className}` : "mw-ui-alert-title"}
      {...props}
    />
  );
}

export function AlertDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={
        className
          ? `mw-ui-alert-description ${className}`
          : "mw-ui-alert-description"
      }
      {...props}
    />
  );
}
