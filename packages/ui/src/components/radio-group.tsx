'use client';
import { RadioGroup as RadixRadioGroup } from "radix-ui";
import type { ComponentProps } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export function RadioGroup({
  className,
  fx = "auto",
  ...props
}: ComponentProps<typeof RadixRadioGroup.Root> & { fx?: PixelFxProp }) {
  const pfx = useComponentPixelFx({ kind: "radio-group", fx });
  return (
    <RadixRadioGroup.Root
      className={cn("mw-ui-radio-group", className)}
      {...pfx.dataAttributes}
      {...props}
    />
  );
}

export function RadioGroupItem({
  className,
  fx = "auto",
  onClick,
  ...props
}: ComponentProps<typeof RadixRadioGroup.Item> & { fx?: PixelFxProp }) {
  const pfx = useComponentPixelFx({
    kind: "radio-group",
    fx,
    placement: "burst",
  });
  return (
    <RadixRadioGroup.Item
      className={cn("mw-ui-radio-item", className)}
      {...pfx.dataAttributes}
      onClick={(e) => {
        pfx.triggerBurst(e);
        onClick?.(e);
      }}
      {...props}
    >
      <RadixRadioGroup.Indicator className="mw-ui-radio-indicator" />
      {pfx.layer}
    </RadixRadioGroup.Item>
  );
}
