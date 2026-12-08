"use client";
import type { HTMLAttributes, ReactNode } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type ToolbarProps = HTMLAttributes<HTMLDivElement> & {
  filters?: ReactNode;
  actions?: ReactNode;
  fx?: PixelFxProp;
};

export function Toolbar({
  filters,
  actions,
  fx = "auto",
  className = "",
  children,
  ...rest
}: ToolbarProps) {
  const pfx = useComponentPixelFx({
    kind: "toolbar",
    fx,
    placement: "background",
  });
  return (
    <div
      role="toolbar"
      className={cn("mw-ui-toolbar", className)}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      {...rest}
    >
      {pfx.layer}
      {filters ? <div className="mw-ui-toolbar-filters">{filters}</div> : null}
      {children}
      {actions ? <div className="mw-ui-toolbar-actions">{actions}</div> : null}
    </div>
  );
}
