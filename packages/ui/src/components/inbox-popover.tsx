import type { ReactNode } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";

export type InboxPopoverProps = {
  title: string;
  subtitle?: string;
  triggerLabel?: string;
  unreadCount?: number;
  isEmpty?: boolean;
  emptyLabel?: string;
  fx?: PixelFxProp;
  children?: ReactNode;
};

export function InboxPopover({
  title,
  subtitle,
  triggerLabel = "Open inbox",
  unreadCount = 0,
  isEmpty = false,
  emptyLabel = "All caught up.",
  fx = "auto",
  children,
}: InboxPopoverProps) {
  const pfx = useComponentPixelFx({
    kind: "inbox-popover",
    fx,
    placement: "background",
  });

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="sm" variant="outline" aria-label={triggerLabel} fx={fx}>
          <span>{triggerLabel}</span>
          {unreadCount > 0 ? (
            <Badge variant="magenta" size="sm">
              {unreadCount}
            </Badge>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        style={{ width: "20rem" }}
        fx={fx}
        {...pfx.dataAttributes}
      >
        <div style={{ display: "grid", gap: "0.55rem", position: "relative", zIndex: 2 }}>
          <div>
            <strong style={{ display: "block", fontSize: "0.92rem" }}>
              {title}
            </strong>
            {subtitle ? (
              <small style={{ color: "var(--mw-muted-foreground)" }}>
                {subtitle}
              </small>
            ) : null}
          </div>
          {isEmpty ? (
            <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--mw-muted-foreground)" }}>
              {emptyLabel}
            </p>
          ) : (
            <div style={{ fontSize: "0.86rem" }}>{children}</div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
