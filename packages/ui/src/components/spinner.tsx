import { forwardRef, type HTMLAttributes } from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import {
  resolveComponentPixelFx,
  type EmpirePaletteId,
  type PixelFxEffectId,
} from "../pixelfx-registry.js";

export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize;
  label?: string;
  showLabel?: boolean;
  fx?: PixelFxEffectId | "auto" | false;
  fxPalette?: EmpirePaletteId;
}

export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>((
  {
    size = "md",
    label = "Loading",
    showLabel = false,
    fx = "auto",
    fxPalette,
    className,
    ...props
  },
  ref,
) => {
  const autoFx = resolveComponentPixelFx("spinner", size);
  const resolvedEffectId =
    fx === false ? null : fx === "auto" ? autoFx.effectId : fx;

  return (
    <span
      ref={ref}
      role="status"
      aria-label={showLabel ? undefined : label}
      className={className ? `mw-ui-spinner ${className}` : "mw-ui-spinner"}
      data-size={size}
      data-pixelfx={resolvedEffectId ?? undefined}
      data-pixelfx-ready={resolvedEffectId ? "true" : undefined}
      {...props}
    >
      <span className="mw-ui-spinner-ring-wrap" aria-hidden="true">
        {resolvedEffectId ? (
          <PixelFxComponentLayer
            effectId={resolvedEffectId}
            paletteId={fxPalette ?? autoFx.paletteId}
            layer={autoFx.layer}
            loop
            active
            speed={autoFx.speed}
            seed={autoFx.seed}
            lightK={autoFx.lightK}
            placement="compact"
            width={48}
            height={48}
          />
        ) : null}
        <span className="mw-ui-spinner-ring" />
      </span>
      {showLabel ? <span>{label}</span> : <span className="sr-only">{label}</span>}
    </span>
  );
});

Spinner.displayName = "Spinner";
