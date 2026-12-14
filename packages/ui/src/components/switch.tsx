'use client';
import { forwardRef } from "react";
import { Switch as RadixSwitch } from "radix-ui";
import { PixelFxComponentLayer, usePixelFxBurst } from "../pixelfx.js";
import {
  resolveComponentPixelFx,
  type EmpirePaletteId,
  type PixelFxEffectId,
} from "../pixelfx-registry.js";

export interface SwitchProps {
  id?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  /** Form association: forwarded to the Radix switch so its value submits with the form. */
  name?: string;
  value?: string;
  form?: string;
  size?: "sm" | "default";
  fx?: PixelFxEffectId | "auto" | false;
  fxPalette?: EmpirePaletteId;
  onCheckedChange?: (checked: boolean) => void;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
}

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  function Switch(
    {
      size = "default",
      fx = "auto",
      fxPalette,
      onCheckedChange,
      className,
      ...props
    }: SwitchProps,
    ref
  ) {
    const burst = usePixelFxBurst();
    const autoFx = resolveComponentPixelFx("switch", size);
    const resolvedEffectId =
      fx === false ? null : fx === "auto" ? autoFx.effectId : fx;

    return (
      <RadixSwitch.Root
        ref={ref}
        className={className ? `mw-ui-switch ${className}` : "mw-ui-switch"}
        data-size={size}
        data-pixelfx={resolvedEffectId ?? undefined}
        data-pixelfx-ready={resolvedEffectId ? "true" : undefined}
        onCheckedChange={(next) => {
          if (resolvedEffectId) burst.trigger();
          onCheckedChange?.(next);
        }}
        {...props}
      >
        <RadixSwitch.Thumb className="mw-ui-switch-thumb" />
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
            width={64}
            height={64}
            onComplete={burst.handleComplete}
          />
        ) : null}
      </RadixSwitch.Root>
    );
  }
);
