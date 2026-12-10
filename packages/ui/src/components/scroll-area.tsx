"use client";
import type { ComponentProps } from "react";
import { ScrollArea as RadixScrollArea } from "radix-ui";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type ScrollAreaProps = ComponentProps<typeof RadixScrollArea.Root> & { fx?: PixelFxProp };

export function ScrollArea({ className, children, fx = "auto", ...props }: ScrollAreaProps) {
  const pfx = useComponentPixelFx({ kind: "scroll-area", fx });
  return (
    <RadixScrollArea.Root className={cn("mw-ui-scroll-area", className)} {...pfx.dataAttributes} {...props}>
      <RadixScrollArea.Viewport className="mw-ui-scroll-area__viewport">{children}</RadixScrollArea.Viewport>
      <RadixScrollArea.Scrollbar orientation="vertical" className="mw-ui-scroll-area__bar">
        <RadixScrollArea.Thumb className="mw-ui-scroll-area__thumb" />
      </RadixScrollArea.Scrollbar>
      <RadixScrollArea.Corner />
    </RadixScrollArea.Root>
  );
}
