import { forwardRef, type ComponentProps } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type StatusPillVariant =
  | "live"
  | "reconnecting"
  | "offline"
  | "magpie"
  | "ready"
  | "absent"
  | "clean"
  | "dirty"
  | "online"
  | "offline-svc"
  | "green"
  | "magenta"
  | "cyan"
  | "yellow"
  | "violet";

export type StatusPillSize = "sm" | "md";

export type StatusPillProps = ComponentProps<"span"> & {
  variant: StatusPillVariant;
  size?: StatusPillSize;
  pulse?: boolean;
  fx?: PixelFxProp;
};

export const StatusPill = forwardRef<HTMLSpanElement, StatusPillProps>(
  function StatusPill(
    { className, variant, size = "sm", pulse = true, fx = "auto", children, ...props },
    ref,
  ) {
    const pfx = useComponentPixelFx({
      kind: "status-pill",
      fx,
      placement: "background",
    });
    const classes = [
      "mw-ui-status-pill",
      `mw-ui-status-pill--${variant}`,
      size !== "md" ? `mw-ui-status-pill--${size}` : "",
      pulse ? "mw-ui-status-pill--pulse" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <span
        ref={ref}
        data-slot="status-pill"
        data-variant={variant}
        data-size={size}
        className={classes}
        {...pfx.dataAttributes}
        {...pfx.handlers}
        {...props}
      >
        {pfx.layer}
        {children}
      </span>
    );
  },
);
