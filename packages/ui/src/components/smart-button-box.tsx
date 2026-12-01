'use client';
import type { HTMLAttributes } from "react";
import React from "react";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
import { cn } from "../utils.js";

export type SmartActionItem = {
  id: string;
  label: string;
  count?: number;
  primary?: boolean;
  disabled?: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  variant?: "default" | "primary" | "outline" | "ghost" | "magenta" | "cyan" | "destructive";
  ariaLabel?: string;
};

export type SmartButtonBoxProps = HTMLAttributes<HTMLDivElement> & {
  primaryActions?: readonly SmartActionItem[];
  secondaryActions?: readonly SmartActionItem[];
  label?: string;
  description?: string;
  count?: number;
  pending?: boolean;
  fx?: PixelFxProp;
};

export function SmartButtonBox({
  primaryActions = [],
  secondaryActions = [],
  label,
  description,
  count,
  pending = false,
  fx = "auto",
  className = "",
  "aria-busy": ariaBusy,
  ...rest
}: SmartButtonBoxProps) {
  const pfx = useComponentPixelFx({
    kind: "smart-button-box",
    fx,
    placement: "background",
  });
  return (
    <div
      role="group"
      aria-busy={ariaBusy ?? (pending ? "true" : undefined)}
      data-label={label}
      data-count={count}
      className={cn("mw-ui-smart-button-box", className)}
      {...pfx.dataAttributes}
      {...pfx.handlers}
      style={{
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "0.5rem",
        padding: "0.6rem",
        border: "1.5px solid var(--mw-border)",
        background: "var(--mw-surface-muted)",
        ...rest.style,
      }}
      {...rest}
    >
      {pfx.layer}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
        {primaryActions.map((action) => (
          <Button
              key={action.id}
              size="sm"
              variant={action.primary ? "default" : "outline"}
              disabled={action.disabled}
              onClick={action.onClick}
            
            type="button"
          >
            {action.icon}
            <span>{action.label}</span>
            {typeof action.count === "number" ? (
              <Badge size="sm" variant={action.primary ? "magenta" : "default"}>
                {action.count}
              </Badge>
            ) : null}
          </Button>
        ))}
      </div>
      {secondaryActions.length > 0 ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          {secondaryActions.map((action) => (
            <Button
                key={action.id}
                size="sm"
                variant="ghost"
                disabled={action.disabled}
                onClick={action.onClick}
              
            type="button"
          >
              {action.label}
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
