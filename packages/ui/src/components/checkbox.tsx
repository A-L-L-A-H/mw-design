'use client';
import { forwardRef, type InputHTMLAttributes } from "react";
import { PixelFxComponentLayer, usePixelFxBurst } from "../pixelfx.js";
import {
  resolveComponentPixelFx,
  type EmpirePaletteId,
  type PixelFxEffectId,
} from "../pixelfx-registry.js";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  fx?: PixelFxEffectId | "auto" | false;
  fxPalette?: EmpirePaletteId;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    { fx = "auto", fxPalette, className, onChange, ...props },
    ref,
  ) {
    const burst = usePixelFxBurst();
    const autoFx = resolveComponentPixelFx("checkbox");
    const resolvedEffectId =
      fx === false ? null : fx === "auto" ? autoFx.effectId : fx;

    return (
      <span
        className="mw-ui-checkbox-wrap"
        data-pixelfx={resolvedEffectId ?? undefined}
        data-pixelfx-ready={resolvedEffectId ? "true" : undefined}
      >
        <input
          ref={ref}
          type="checkbox"
          className={
            className ? `mw-ui-checkbox ${className}` : "mw-ui-checkbox"
          }
          onChange={(event) => {
            if (resolvedEffectId) burst.trigger();
            onChange?.(event);
          }}
          {...props}
        />
        {resolvedEffectId ? (
          <PixelFxComponentLayer
            effectId={resolvedEffectId}
            paletteId={fxPalette ?? autoFx.paletteId}
            layer={autoFx.layer}
            loop={false}
            active={burst.active}
            speed={autoFx.speed}
            seed={autoFx.seed + burst.triggerKey}
            lightK={autoFx.lightK}
            triggerKey={burst.triggerKey}
            placement="burst"
            width={56}
            height={56}
            onComplete={burst.handleComplete}
          />
        ) : null}
      </span>
    );
  },
);
