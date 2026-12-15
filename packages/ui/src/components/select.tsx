'use client';
import { Select as RadixSelect } from "radix-ui";
import type { ComponentProps } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export const Select = RadixSelect.Root;
export const SelectValue = RadixSelect.Value;
export const SelectGroup = RadixSelect.Group;
export const SelectLabel = RadixSelect.Label;
export const SelectIndicator = RadixSelect.ItemIndicator;

export function SelectTrigger({
  className,
  children,
  size = "default",
  fullWidth = false,
  fx = "auto",
  ...props
}: ComponentProps<typeof RadixSelect.Trigger> & {
  size?: "sm" | "default";
  fullWidth?: boolean;
  fx?: PixelFxProp;
}) {
  const pfx = useComponentPixelFx({ kind: "select", fx });
  return (
    <RadixSelect.Trigger
      data-slot="select-trigger"
      data-size={size}
      data-full-width={fullWidth ? "true" : undefined}
      className={cn("mw-ui-select-trigger", className)}
      {...pfx.dataAttributes}
      {...props}
    >
      {children}
      <RadixSelect.Icon aria-hidden="true">▾</RadixSelect.Icon>
    </RadixSelect.Trigger>
  );
}

export function SelectContent({
  className,
  children,
  position = "popper",
  fx = "auto",
  ...props
}: ComponentProps<typeof RadixSelect.Content> & { fx?: PixelFxProp }) {
  const pfx = useComponentPixelFx({
    kind: "select",
    fx,
    placement: "background",
  });
  return (
    <RadixSelect.Portal>
      <RadixSelect.Content
        position={position}
        sideOffset={4}
        className={cn("mw-ui-select-content", className)}
        {...pfx.dataAttributes}
        {...pfx.handlers}
        {...props}
      >
        {pfx.layer}
        <RadixSelect.Viewport>{children}</RadixSelect.Viewport>
      </RadixSelect.Content>
    </RadixSelect.Portal>
  );
}

export function SelectItem({
  className,
  children,
  ...props
}: ComponentProps<typeof RadixSelect.Item>) {
  return (
    <RadixSelect.Item
      className={cn("mw-ui-select-item", className)}
      {...props}
    >
      <RadixSelect.ItemText>{children}</RadixSelect.ItemText>
    </RadixSelect.Item>
  );
}
