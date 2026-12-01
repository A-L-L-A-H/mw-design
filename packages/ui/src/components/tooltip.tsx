'use client';
import { Tooltip as RadixTooltip } from "radix-ui";
import type { ComponentProps } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export const TooltipProvider = RadixTooltip.Provider;
export const Tooltip = RadixTooltip.Root;

export function TooltipTrigger({
  className,
  ...props
}: ComponentProps<typeof RadixTooltip.Trigger>) {
  return (
    <RadixTooltip.Trigger
      data-slot="tooltip-trigger"
      className={cn("mw-ui-tooltip-trigger", className)}
      {...props}
    />
  );
}

export function TooltipContent({
  className,
  sideOffset = 6,
  fx = "auto",
  children,
  ...props
}: ComponentProps<typeof RadixTooltip.Content> & { fx?: PixelFxProp }) {
  const pfx = useComponentPixelFx({
    kind: "tooltip",
    fx,
    placement: "compact",
  });
  return (
    <RadixTooltip.Portal>
      <RadixTooltip.Content
        sideOffset={sideOffset}
        className={cn("mw-ui-tooltip-content", className)}
        {...pfx.dataAttributes}
        {...props}
      >
        {pfx.layer}
        {children}
      </RadixTooltip.Content>
    </RadixTooltip.Portal>
  );
}
