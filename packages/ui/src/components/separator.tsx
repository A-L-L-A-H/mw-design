"use client";
import { forwardRef, type HTMLAttributes } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  variant?: "solid" | "dashed";
  label?: string;
  fx?: PixelFxProp;
}

export const Separator = forwardRef<HTMLElement, SeparatorProps>((
  {
    orientation = "horizontal",
    variant = "solid",
    label,
    fx = "auto",
    className,
    ...props
  },
  ref,
) => {
  const pfx = useComponentPixelFx({ kind: "separator", fx });

  if (orientation === "vertical") {
    return (
      <span
        ref={ref as any}
        role="separator"
        aria-orientation="vertical"
        className={cn("mw-ui-separator", className)}
        data-orientation="vertical"
        data-variant={variant}
        {...pfx.dataAttributes}
        {...props}
      />
    );
  }
  return (
    <div
      ref={ref as any}
      role="separator"
      aria-orientation="horizontal"
      className={cn("mw-ui-separator", className)}
      data-orientation="horizontal"
      data-variant={variant}
      {...pfx.dataAttributes}
      {...props}
    >
      <hr className="mw-ui-separator-line" />
      {label ? <span>{label}</span> : null}
      {label ? <hr className="mw-ui-separator-line" /> : null}
    </div>
  );
});

Separator.displayName = "Separator";
