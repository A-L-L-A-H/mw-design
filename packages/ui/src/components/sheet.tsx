'use client';
import { Dialog as RadixDialog } from "radix-ui";
import type { ComponentProps, HTMLAttributes } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export const Sheet = RadixDialog.Root;
export function SheetTrigger({
  className,
  ...props
}: ComponentProps<typeof RadixDialog.Trigger>) {
  return (
    <RadixDialog.Trigger
      data-slot="sheet-trigger"
      className={cn("mw-ui-sheet-trigger", className)}
      {...props}
    />
  );
}
export function SheetClose({
  className,
  ...props
}: ComponentProps<typeof RadixDialog.Close>) {
  return (
    <RadixDialog.Close
      data-slot="sheet-close"
      className={cn("mw-ui-sheet-close", className)}
      {...props}
    />
  );
}

export function SheetContent({
  className,
  children,
  side = "left",
  fx = "auto",
  ...props
}: ComponentProps<typeof RadixDialog.Content> & { fx?: PixelFxProp; side?: "left" | "right" | "top" | "bottom" }) {
  const pfx = useComponentPixelFx({
    kind: "sheet",
    fx,
    placement: "background",
  });
  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay
        className="mw-ui-sheet-overlay"
        data-slot="sheet-overlay"
      />
      <RadixDialog.Content
        className={cn("mw-ui-sheet-content", className)}
        data-slot="sheet-content"
        data-side={side}
        {...pfx.dataAttributes}
        {...props}
        {...pfx.handlers}
      >
        {pfx.layer}
        {children}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
}

export function SheetHeader({
  style,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div style={{ display: "grid", gap: "0.35rem", ...style }} {...props} />
  );
}

export function SheetFooter({
  style,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      style={{
        marginTop: "auto",
        display: "flex",
        justifyContent: "flex-end",
        gap: "0.5rem",
        ...style,
      }}
      {...props}
    />
  );
}

export function SheetTitle({
  style,
  ...props
}: ComponentProps<typeof RadixDialog.Title>) {
  return (
    <RadixDialog.Title
      style={{ margin: 0, fontSize: "1.08rem", fontWeight: 700, ...style }}
      {...props}
    />
  );
}

export function SheetDescription({
  style,
  ...props
}: ComponentProps<typeof RadixDialog.Description>) {
  return (
    <RadixDialog.Description
      style={{
        margin: 0,
        fontSize: "0.86rem",
        color: "var(--mw-muted-foreground)",
        ...style,
      }}
      {...props}
    />
  );
}
