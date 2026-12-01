'use client';
import { forwardRef } from "react";
import { RadioGroup as RadixRadioGroup } from "radix-ui";
import type { ComponentProps } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export const RadioGroup = forwardRef<
  React.ElementRef<typeof RadixRadioGroup.Root>,
  ComponentProps<typeof RadixRadioGroup.Root> & { fx?: PixelFxProp }
>(({ className, fx = "auto", ...props }, ref) => {
  const pfx = useComponentPixelFx({ kind: "radio-group", fx });
  return (
    <RadixRadioGroup.Root
      ref={ref}
      className={cn("mw-ui-radio-group", className)}
      {...pfx.dataAttributes}
      {...props}
    />
  );
});
RadioGroup.displayName = "RadioGroup";

export const RadioGroupItem = forwardRef<
  React.ElementRef<typeof RadixRadioGroup.Item>,
  ComponentProps<typeof RadixRadioGroup.Item> & { fx?: PixelFxProp }
>(({ className, fx = "auto", onClick, ...props }, ref) => {
  const pfx = useComponentPixelFx({
    kind: "radio-group",
    fx,
    placement: "burst",
  });
  return (
    <RadixRadioGroup.Item
      ref={ref}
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
});
RadioGroupItem.displayName = "RadioGroupItem";
