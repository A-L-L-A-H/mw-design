import type { HTMLAttributes } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
  fx?: PixelFxProp;
}

export function Skeleton({
  label,
  fx = "auto",
  className,
  ...props
}: SkeletonProps) {
  const pfx = useComponentPixelFx({
    kind: "skeleton",
    fx,
    placement: "background",
  });
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label ?? "Loading"}
      className={cn("mw-ui-skeleton", className)}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      {...props}
    >
      {pfx.layer}
    </div>
  );
}
