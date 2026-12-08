"use client";
import { forwardRef, type SelectHTMLAttributes } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export interface SelectFieldProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "size"
> {
  fx?: PixelFxProp;
  size?: "sm" | "md" | "lg";
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  function SelectField({ className, fx = "auto", size = "lg", ...props }, ref) {
    const pfx = useComponentPixelFx({ kind: "select-field", fx });
    return (
      <select
        ref={ref}
        className={cn("mw-ui-select-field", className)}
        data-size={size}
        {...pfx.dataAttributes}
        {...props}
      />
    );
  },
);
