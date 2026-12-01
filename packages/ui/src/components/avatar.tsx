"use client";

import { forwardRef, type HTMLAttributes } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  fx?: PixelFxProp;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
  (
    {
      name,
      src,
      size = "md",
      fx = "auto",
      className,
      onMouseEnter,
      onMouseLeave,
      ...props
    },
    ref,
  ) => {
    const pfx = useComponentPixelFx({
      kind: "avatar",
      fx,
      placement: "compact",
    });

    return (
      <span
        ref={ref}
        role="img"
        aria-label={name}
        className={cn("mw-ui-avatar", className)}
        data-size={size}
        {...pfx.dataAttributes}
        onMouseEnter={(e) => {
          pfx.handlers.onMouseEnter();
          onMouseEnter?.(e);
        }}
        onMouseLeave={(e) => {
          pfx.handlers.onMouseLeave();
          onMouseLeave?.(e);
        }}
        {...props}
      >
        {pfx.layer}
        {src ? (
          <img
            src={src}
            alt={name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          getInitials(name)
        )}
      </span>
    );
  },
);

Avatar.displayName = "Avatar";
