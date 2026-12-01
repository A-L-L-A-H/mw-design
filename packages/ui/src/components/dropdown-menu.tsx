'use client';
import { DropdownMenu as RadixDropdown } from "radix-ui";
import type { ComponentProps } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export const DropdownMenu = RadixDropdown.Root;

export function DropdownMenuTrigger({
  className,
  ...props
}: ComponentProps<typeof RadixDropdown.Trigger>) {
  return (
    <RadixDropdown.Trigger
      data-slot="dropdown-menu-trigger"
      className={cn("mw-ui-dropdown-trigger", className)}
      {...props}
    />
  );
}

export function DropdownMenuContent({
  className,
  sideOffset = 6,
  fx = "auto",
  children,
  ...props
}: ComponentProps<typeof RadixDropdown.Content> & { fx?: PixelFxProp }) {
  const pfx = useComponentPixelFx({
    kind: "dropdown-menu",
    fx,
    placement: "background",
  });
  return (
    <RadixDropdown.Portal>
      <RadixDropdown.Content
        sideOffset={sideOffset}
        className={cn("mw-ui-dropdown-content", className)}
        {...pfx.dataAttributes}
        {...pfx.handlers}
        {...props}
      >
        {pfx.layer}
        {children}
      </RadixDropdown.Content>
    </RadixDropdown.Portal>
  );
}

export function DropdownMenuLabel({
  className,
  ...props
}: ComponentProps<typeof RadixDropdown.Label>) {
  return (
    <RadixDropdown.Label
      className={cn("mw-ui-dropdown-label", className)}
      {...props}
    />
  );
}

export function DropdownMenuItem({
  className,
  variant,
  ...props
}: ComponentProps<typeof RadixDropdown.Item> & { variant?: "default" | "destructive" }) {
  return (
    <RadixDropdown.Item
      data-variant={variant ?? "default"}
      className={cn("mw-ui-dropdown-item", className)}
      {...props}
    />
  );
}

export function DropdownMenuSeparator({
  className,
  ...props
}: ComponentProps<typeof RadixDropdown.Separator>) {
  return (
    <RadixDropdown.Separator
      className={cn("mw-ui-dropdown-separator", className)}
      {...props}
    />
  );
}
