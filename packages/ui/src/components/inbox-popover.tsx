'use client';
import type { ReactNode } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";

export type InboxPopoverProps = {
  title: string;
  subtitle?: string;
  triggerId?: string;
  triggerLabel?: string;
  triggerTitle?: string;
  triggerIcon?: ReactNode;
  unreadCount?: number;
  isEmpty?: boolean;
  unavailable?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  error?: ReactNode;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: ReactNode;
  headerAction?: ReactNode;
  emptyLabel?: string;
  fx?: PixelFxProp;
  children?: ReactNode;
  footer?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function InboxPopover({
  title,
  subtitle,
  triggerId,
  triggerLabel = "Open inbox",
  triggerTitle,
  triggerIcon,
  unreadCount = 0,
  isEmpty = false,
  unavailable = false,
  loading = false,
  loadingLabel = "Loading notifications…",
  error,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  headerAction,
  emptyLabel = "All caught up.",
  fx = "auto",
  children,
  footer,
  open,
  onOpenChange,
}: InboxPopoverProps) {
  const pfx = useComponentPixelFx({
    kind: "inbox-popover",
    fx,
    placement: "background",
  });

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
            id={triggerId}
            size="sm"
            variant="outline"
            aria-label={triggerLabel}
            title={triggerTitle}
            data-slot="inbox-popover-trigger"
            fx={fx}
          
            type="button"
          >
          {triggerIcon}
          <span>{triggerLabel}</span>
          {unreadCount > 0 ? (
            <Badge variant="magenta" size="sm">
              {unreadCount}
            </Badge>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        data-slot="inbox-popover"
        align="end"
        style={{ width: "20rem" }}
        fx={fx}
        {...pfx.dataAttributes}
      >
        <div style={{ display: "grid", gap: "0.55rem", position: "relative", zIndex: 2 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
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
            {headerAction}
          </div>
          {unavailable ? (
            <p role="status" style={{ margin: 0 }}>Notifications are unavailable.</p>
          ) : loading ? (
            <p role="status" style={{ margin: 0 }}>{loadingLabel}</p>
          ) : error ? (
            <div role="alert" style={{ display: "grid", gap: "0.4rem" }}>
              <span>{error}</span>
              {onRetry ? (
                <Button
                    size="sm"
                    variant="outline"
                    data-slot="inbox-popover-retry"
                    onClick={onRetry}
                  
            type="button"
          >
                  Retry
                </Button>
              ) : null}
            </div>
          ) : isEmpty ? (
            <div style={{ display: "grid", gap: "0.25rem" }}>
              {emptyIcon}
              {emptyTitle ? <strong>{emptyTitle}</strong> : null}
              <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--mw-muted-foreground)" }}>
                {emptyDescription ?? emptyLabel}
              </p>
            </div>
          ) : (
            <div style={{ fontSize: "0.86rem" }}>{children}</div>
          )}
          {footer}
        </div>
      </PopoverContent>
    </Popover>
  );
}
