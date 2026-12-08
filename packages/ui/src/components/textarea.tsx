"use client";
import { forwardRef, type TextareaHTMLAttributes } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  fx?: PixelFxProp;
  size?: "sm" | "md" | "lg";
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ className, fx = "auto", size = "sm", ...props }, ref) {
    const pfx = useComponentPixelFx({ kind: "textarea", fx });
    return (
      <textarea
        ref={ref}
        className={cn("mw-ui-textarea", className)}
        data-size={size}
        {...pfx.dataAttributes}
        {...props}
      />
    );
  },
);
