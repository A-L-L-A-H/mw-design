"use client";
import type { LabelHTMLAttributes } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  fx?: PixelFxProp;
}

export function Label({ className, fx = "auto", ...props }: LabelProps) {
  const pfx = useComponentPixelFx({ kind: "label", fx });
  return (
    <label
      className={cn("mw-ui-label", className)}
      {...pfx.dataAttributes}
      {...props}
    />
  );
}
