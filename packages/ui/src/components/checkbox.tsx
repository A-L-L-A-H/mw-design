'use client';
import { forwardRef, type InputHTMLAttributes } from "react";
import { PixelFxComponentLayer, usePixelFxBurst } from "../pixelfx.js";
import {
  resolveComponentFxProp,
  type EmpirePaletteId,
  type PixelFxEffectId,
  type PixelFxProp,
} from "../pixelfx-registry.js";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  fx?: PixelFxProp;
  fxPalette?: EmpirePaletteId;
  fxPlacement?: "background" | "burst" | "inline" | "compact";
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    { fx = "auto", fxPalette, fxPlacement = "burst", className, onChange, ...props },
    ref,
  ) {
    const burst = usePixelFxBurst();
    const resolved = resolveComponentFxProp("checkbox", undefined, fx);

    return (
      <span
        className="mw-ui-checkbox-wrap"
        data-pixelfx={resolved?.effectId ?? undefined}
        data-pixelfx-ready={resolved ? "true" : undefined}
      >
        <input
          ref={ref}
          type="checkbox"
          className={
            className ? `mw-ui-checkbox ${className}` : "mw-ui-checkbox"
          }
          onChange={(event) => {
            if (resolved) burst.trigger();
            onChange?.(event);
          }}
          {...props}
        />
        {resolved ? (
          <PixelFxComponentLayer
            effectId={resolved.effectId}
            paletteId={fxPalette ?? resolved.paletteId}
            layer={resolved.layer}
            loop={false}
            active={burst.active}
            speed={resolved.speed}
            seed={resolved.seed + burst.triggerKey}
            lightK={resolved.lightK}
            triggerKey={burst.triggerKey}
            placement={fxPlacement}
            width={56}
            height={56}
            onComplete={burst.handleComplete}
          />
        ) : null}
      </span>
    );
  },
);
