"use client";
import { forwardRef, type InputHTMLAttributes } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  fx?: PixelFxProp;
  size?: "sm" | "md" | "lg";
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, fx = "auto", size = "sm", ...props },
  ref,
) {
  const pfx = useComponentPixelFx({ kind: "input", fx });
  return (
    <input
      ref={ref}
      className={cn("mw-ui-input", className)}
      data-size={size}
      {...pfx.dataAttributes}
      {...props}
    />
  );
});
