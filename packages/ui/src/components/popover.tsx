'use client';
import { Popover as RadixPopover } from "radix-ui";
import type { ComponentProps, HTMLAttributes } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export const Popover = RadixPopover.Root;
export const PopoverTrigger = RadixPopover.Trigger;

export function PopoverContent({
  className,
  sideOffset = 6,
  fx = "auto",
  children,
  ...props
}: ComponentProps<typeof RadixPopover.Content> & { fx?: PixelFxProp }) {
  const pfx = useComponentPixelFx({
    kind: "popover",
    fx,
    placement: "background",
  });
  return (
    <RadixPopover.Portal>
      <RadixPopover.Content
        sideOffset={sideOffset}
        className={cn("mw-ui-popover-content", className)}
        {...pfx.dataAttributes}
        {...pfx.handlers}
        {...props}
      >
        {pfx.layer}
        {children}
      </RadixPopover.Content>
    </RadixPopover.Portal>
  );
}

export function PopoverHeader({
  style,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div style={{ display: "grid", gap: "0.25rem", padding: "0.35rem", ...style }} {...props} />
  );
}

export function PopoverTitle({
  style,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2 data-slot="popover-title" style={{ margin: 0, fontSize: "0.9rem", fontWeight: 700, ...style }} {...props} />
  );
}

export function PopoverDescription({
  style,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      style={{
        margin: 0,
        fontSize: "0.8rem",
        color: "var(--mw-muted-foreground)",
        ...style,
      }}
      {...props}
    />
  );
}
